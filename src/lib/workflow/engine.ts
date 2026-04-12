import { createServiceClient } from '@/lib/supabase/server'
import type { SupabaseClient } from '@supabase/supabase-js'
import type { Database } from '@/types/database'
import {
  getMeeting,
  getRaceSession,
  getDriversForSession,
  getSessionResults,
  getStints,
  getPitStops,
  getLaps,
  getRaceControl,
  getWeather,
  getChampionshipDrivers,
  getChampionshipTeams,
} from '@/lib/openf1/client'
import { getAIProvider, AIProviderError } from '@/lib/ai'
import { generateFallbackReport } from '@/lib/ai/fallback'
import { deriveAnalysisPayload, buildReportJSON, type RawRaceData } from './analysis'
import type { JobInput } from '@/types'
import crypto from 'crypto'

export interface WorkflowResult {
  success: boolean
  reportId?: string
  source: 'ai' | 'fallback' | 'skipped'
  error?: string
  attempts: number
}

/** Main workflow: fetch data → derive → AI → validate → save */
export async function generateRaceReport(input: JobInput): Promise<WorkflowResult> {
  const supabase = createServiceClient()
  const jobId = crypto.randomUUID()
  const startedAt = new Date().toISOString()

  // Log job start
  await supabase.from('job_runs').insert({
    id: jobId,
    job_type: input.jobType,
    meeting_key: input.meetingKey,
    session_key: input.sessionKey,
    status: 'started',
    started_at: startedAt,
    log_json: { input, step: 'started' },
  })

  const log = (step: string, data?: unknown) => {
    console.log(`[pitwall-workflow] ${step}`, data ?? '')
  }

  try {
    // ── Step 1: Check for existing report ─────────────────────
    const { data: existing } = await supabase
      .from('race_reports')
      .select('id, status')
      .eq('session_key', input.sessionKey)
      .single()

    if (existing?.status === 'ready') {
      log('skip: report already exists', { id: existing.id })
      await finalizeJob(supabase, jobId, 'success', { step: 'skipped — already ready' })
      return { success: true, reportId: existing.id, source: 'skipped', attempts: 0 }
    }

    // ── Step 2: Fetch all raw data ─────────────────────────────
    log('fetching raw data...')

    const [meeting, session, drivers, results, stints, pitStops, raceControl, weather] =
      await Promise.all([
        getMeeting(input.meetingKey),
        getRaceSession(input.meetingKey),
        getDriversForSession(input.sessionKey),
        getSessionResults(input.sessionKey),
        getStints(input.sessionKey),
        getPitStops(input.sessionKey),
        getRaceControl(input.sessionKey),
        getWeather(input.sessionKey),
      ])

    if (!meeting || !session) {
      throw new Error(`Meeting or session not found for meetingKey=${input.meetingKey}`)
    }

    if (results.length === 0) {
      throw new Error('No race results found — race may not be complete yet')
    }

    // Laps are large — fetch only for top 10 drivers
    const topDriverNumbers = results
      .sort((a, b) => a.position - b.position)
      .slice(0, 10)
      .map((r) => r.driver_number)

    const lapData = await Promise.all(
      topDriverNumbers.slice(0, 6).map((dn) => getLaps(input.sessionKey, dn))
    )
    const laps = lapData.flat()

    // Championship standings
    const [championshipDrivers, championshipTeams] = await Promise.all([
      getChampionshipDrivers(input.meetingKey).catch(() => []),
      getChampionshipTeams(input.meetingKey).catch(() => []),
    ])

    const rawData: RawRaceData = {
      meeting,
      session,
      drivers,
      results,
      stints,
      pitStops,
      laps,
      raceControl,
      weather,
      championshipDrivers,
      championshipTeams,
    }

    // ── Step 3: Derive analysis payload ───────────────────────
    log('deriving analysis payload...')
    const payload = deriveAnalysisPayload(rawData)

    // Hash the source data to detect duplicates
    const dataHash = crypto
      .createHash('sha256')
      .update(JSON.stringify({ results, stints, pitStops }))
      .digest('hex')

    // ── Step 4: Create/update report row as processing ─────────
    const shareSlug = `${payload.race.seasonYear}-${meeting.meeting_name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')}`

    let reportId: string

    if (existing) {
      reportId = existing.id
      await supabase
        .from('race_reports')
        .update({ status: 'processing', updated_at: new Date().toISOString() })
        .eq('id', reportId)
    } else {
      const { data: newReport, error } = await supabase
        .from('race_reports')
        .insert({
          meeting_key: input.meetingKey,
          session_key: input.sessionKey,
          season_year: input.seasonYear,
          title: `${meeting.meeting_name} ${input.seasonYear} — Race Report`,
          status: 'processing',
          share_slug: shareSlug,
          source_data_hash: dataHash,
        })
        .select('id')
        .single()

      if (error || !newReport) {
        throw new Error(`Failed to create report row: ${error?.message}`)
      }
      reportId = newReport.id
    }

    // ── Step 5: AI generation with retry ──────────────────────
    log('running AI generation...')
    const provider = getAIProvider()
    let aiResponse = null
    let reportSource: 'ai' | 'fallback' = 'ai'
    let totalAttempts = 0
    let lastAIError = ''

    // Attempt 1
    try {
      totalAttempts++
      aiResponse = await provider.generateReport(payload)
      log('AI attempt 1 succeeded')
    } catch (err) {
      lastAIError = err instanceof Error ? err.message : String(err)
      log('AI attempt 1 failed', lastAIError)

      // Attempt 2 — stricter repair prompt if it was a parse error
      if (err instanceof AIProviderError && err.retryable) {
        try {
          totalAttempts++
          await new Promise((r) => setTimeout(r, 2000)) // Brief pause before retry
          aiResponse = await provider.generateReport(payload)
          log('AI attempt 2 succeeded')
        } catch (err2) {
          lastAIError = err2 instanceof Error ? err2.message : String(err2)
          log('AI attempt 2 failed — using fallback', lastAIError)
          aiResponse = null
        }
      }
    }

    // Fallback if both AI attempts failed
    if (!aiResponse) {
      log('generating deterministic fallback report...')
      aiResponse = generateFallbackReport(payload)
      reportSource = 'fallback'
    }

    // ── Step 6: Build final report JSON ───────────────────────
    log('building report JSON...')
    const reportJSON = buildReportJSON(payload, aiResponse, rawData)

    // ── Step 7: Save to database ──────────────────────────────
    log('saving report to database...')
    const { error: saveError } = await supabase
      .from('race_reports')
      .update({
        status: 'ready',
        headline: aiResponse.headline,
        subheadline: aiResponse.subheadline,
        summary: aiResponse.winnerSummary,
        report_json: reportJSON as any,
        source_data_hash: dataHash,
        ai_provider: reportSource === 'ai' ? provider.name : 'fallback',
        ai_model: reportSource === 'ai' ? provider.model : 'deterministic',
        report_source: reportSource,
        generated_at: new Date().toISOString(),
        error_message: reportSource === 'fallback' ? lastAIError : null,
        updated_at: new Date().toISOString(),
      })
      .eq('id', reportId)

    if (saveError) {
      throw new Error(`Failed to save report: ${saveError.message}`)
    }

    log('report generation complete', { reportId, source: reportSource })

    await finalizeJob(supabase, jobId, 'success', {
      reportId,
      source: reportSource,
      attempts: totalAttempts,
      step: 'complete',
    })

    return {
      success: true,
      reportId,
      source: reportSource,
      attempts: totalAttempts,
    }
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err)
    log('workflow failed', message)

    await supabase
      .from('race_reports')
      .update({
        status: 'failed',
        error_message: message,
        updated_at: new Date().toISOString(),
      })
      .eq('session_key', input.sessionKey)
      .eq('status', 'processing')

    await finalizeJob(supabase, jobId, 'failed', { error: message, step: 'failed' })

    return { success: false, error: message, source: 'fallback', attempts: 0 }
  }
}

/** Daily sync: find races needing reports and trigger generation */
export async function dailySync(seasonYear: number) {
  const supabase = createServiceClient()
  const results = []

  // Find race sessions with no ready report
  const { data: sessions } = await supabase
    .from('sessions')
    .select('session_key, meeting_key, date_start, date_end, meetings(grand_prix_name, season_year)')
    .eq('session_type', 'Race')
    .lt('date_end', new Date().toISOString())
    .order('date_start', { ascending: false })

  if (!sessions?.length) {
    return { synced: 0, message: 'No completed race sessions found' }
  }

  for (const session of sessions.slice(0, 3)) {
    // Check if report exists
    const { data: report } = await supabase
      .from('race_reports')
      .select('id, status')
      .eq('session_key', session.session_key)
      .single()

    if (report?.status === 'ready') continue

    const meetingData = session.meetings as any
    if (!meetingData?.season_year || meetingData.season_year !== seasonYear) continue

    const input: JobInput = {
      jobType: 'race_report_generation',
      meetingKey: session.meeting_key,
      sessionKey: session.session_key,
      seasonYear,
      meetingName: meetingData?.grand_prix_name ?? 'Unknown Grand Prix',
      sessionName: 'Race',
      triggeredBy: 'cron',
      requestedAt: new Date().toISOString(),
    }

    const result = await generateRaceReport(input)
    results.push({ sessionKey: session.session_key, ...result })

    // Only process the most recent missing report per daily run
    if (result.success) break
  }

  return { synced: results.length, results }
}

async function finalizeJob(
  supabase: SupabaseClient<Database>,
  jobId: string,
  status: 'success' | 'failed',
  log: Record<string, unknown>
) {
  await supabase
    .from('job_runs')
    .update({
      status,
      log_json: log,
      finished_at: new Date().toISOString(),
    })
    .eq('id', jobId)
}

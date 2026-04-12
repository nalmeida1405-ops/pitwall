import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import { getTeamColor, formatLapTime } from '@/lib/utils'
import { TeamBadge } from '@/components/ui/badges'
import CompareClient from '@/components/compare/CompareClient'

export const metadata = { title: 'Driver Comparison' }

export default async function ComparePage({
  searchParams,
}: {
  searchParams: Promise<{ a?: string; b?: string; season?: string }>
}) {
  const { a, b, season } = await searchParams
  const supabase = await createClient()

  const [{ data: drivers }, { data: reports }] = await Promise.all([
    supabase.from('drivers').select('*').order('full_name'),
    supabase
      .from('race_reports')
      .select('id, report_json, meetings(grand_prix_name, round_number, country_code)')
      .eq('status', 'ready')
      .eq('season_year', parseInt(season ?? '2025'))
      .order('created_at', { ascending: true }),
  ])

  const driverA = a ? drivers?.find((d: any) => d.driver_number === parseInt(a)) : null
  const driverB = b ? drivers?.find((d: any) => d.driver_number === parseInt(b)) : null

  // Build season comparison from reports
  const seasonStats = buildSeasonStats(
    reports ?? [],
    a ? parseInt(a) : null,
    b ? parseInt(b) : null
  )

  return (
    <div>
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontSize: 24, fontWeight: 500, marginBottom: 4 }}>Driver Comparison</h1>
        <p style={{ fontSize: 14, color: 'var(--text-muted)' }}>Head-to-head season stats, pace, and results</p>
      </div>

      <CompareClient
        drivers={drivers ?? []}
        driverA={driverA}
        driverB={driverB}
        seasonStats={seasonStats}
        currentA={a ?? ''}
        currentB={b ?? ''}
        season={season ?? '2025'}
      />
    </div>
  )
}

function buildSeasonStats(
  reports: any[],
  driverANum: number | null,
  driverBNum: number | null
) {
  if (!driverANum || !driverBNum) return null

  const stats: Record<number, {
    points: number
    wins: number
    podiums: number
    avgFinish: number
    races: number
    bestFinish: number
    finishes: number[]
    avgPace: number
    paceRaces: number
  }> = {
    [driverANum]: { points: 0, wins: 0, podiums: 0, avgFinish: 0, races: 0, bestFinish: 20, finishes: [], avgPace: 0, paceRaces: 0 },
    [driverBNum]: { points: 0, wins: 0, podiums: 0, avgFinish: 0, races: 0, bestFinish: 20, finishes: [], avgPace: 0, paceRaces: 0 },
  }

  for (const report of reports) {
    const json = report.report_json as any
    if (!json?.tables?.results) continue

    for (const driverNum of [driverANum, driverBNum]) {
      const result = json.tables.results.find((r: any) => r.driverNumber === driverNum)
      if (!result) continue

      stats[driverNum].races++
      stats[driverNum].points += result.points ?? 0
      stats[driverNum].finishes.push(result.position)
      if (result.position < stats[driverNum].bestFinish) stats[driverNum].bestFinish = result.position
      if (result.position === 1) stats[driverNum].wins++
      if (result.position <= 3) stats[driverNum].podiums++
    }

    // Pace from paceSummary
    const pace = json.paceSummary?.selectedDrivers ?? []
    for (const driverNum of [driverANum, driverBNum]) {
      const p = pace.find((d: any) => d.driverNumber === driverNum)
      if (!p || !p.avgLapTimeSeconds) continue
      stats[driverNum].avgPace = (stats[driverNum].avgPace * stats[driverNum].paceRaces + p.avgLapTimeSeconds) / (stats[driverNum].paceRaces + 1)
      stats[driverNum].paceRaces++
    }
  }

  // Average finish
  for (const driverNum of [driverANum, driverBNum]) {
    const s = stats[driverNum]
    s.avgFinish = s.finishes.length > 0 ? s.finishes.reduce((a, b) => a + b, 0) / s.finishes.length : 0
  }

  return { [driverANum]: stats[driverANum], [driverBNum]: stats[driverBNum] }
}

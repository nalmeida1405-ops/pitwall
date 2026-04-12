import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { generateRaceReport } from '@/lib/workflow/engine'

export const runtime = 'nodejs'
export const maxDuration = 300

function isAuthorized(req: NextRequest): boolean {
  // Vercel Cron: Authorization: Bearer <CRON_SECRET>
  const authHeader = req.headers.get('authorization')
  if (authHeader === `Bearer ${process.env.CRON_SECRET}` && process.env.CRON_SECRET) {
    return true
  }
  // Manual trigger: x-internal-secret header
  const secret = req.headers.get('x-internal-secret')
  return !!(secret && secret === process.env.INTERNAL_JOB_SECRET)
}

const BodySchema = z.object({
  meetingKey: z.number().int(),
  sessionKey: z.number().int(),
  seasonYear: z.number().int(),
  meetingName: z.string(),
})

export async function POST(req: NextRequest) {
  if (!isAuthorized(req)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const body = await req.json().catch(() => null)
  const parsed = BodySchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Invalid request', issues: parsed.error.issues },
      { status: 400 }
    )
  }

  const { meetingKey, sessionKey, seasonYear, meetingName } = parsed.data

  const result = await generateRaceReport({
    jobType: 'race_report_generation',
    meetingKey,
    sessionKey,
    seasonYear,
    meetingName,
    sessionName: 'Race',
    triggeredBy: 'manual',
    requestedAt: new Date().toISOString(),
  })

  return NextResponse.json(result, { status: result.success ? 200 : 500 })
}

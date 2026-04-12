import { NextRequest, NextResponse } from 'next/server'
import { dailySync } from '@/lib/workflow/engine'

export const runtime = 'nodejs'
export const maxDuration = 300 // 5 minutes

function isAuthorized(req: NextRequest): boolean {
  // Vercel Cron auto-injects Authorization: Bearer <CRON_SECRET>
  const authHeader = req.headers.get('authorization')
  if (authHeader && process.env.CRON_SECRET) {
    const token = authHeader.replace('Bearer ', '')
    if (token === process.env.CRON_SECRET) return true
  }
  // Manual trigger uses x-internal-secret header
  const secret = req.headers.get('x-internal-secret')
  return secret === process.env.INTERNAL_JOB_SECRET
}

export async function POST(req: NextRequest) {
  if (!isAuthorized(req)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const seasonYear = parseInt(
    process.env.CURRENT_SEASON ?? String(new Date().getFullYear())
  )

  try {
    const result = await dailySync(seasonYear)
    return NextResponse.json({ ok: true, ...result })
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err)
    console.error('[daily-sync]', message)
    return NextResponse.json({ ok: false, error: message }, { status: 500 })
  }
}

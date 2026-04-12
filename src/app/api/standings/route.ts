import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { z } from 'zod'

const QuerySchema = z.object({
  season: z.coerce.number().int().default(2025),
  type: z.enum(['drivers', 'teams']).default('drivers'),
})

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl
  const query = QuerySchema.safeParse({
    season: searchParams.get('season'),
    type: searchParams.get('type'),
  })

  if (!query.success) {
    return NextResponse.json({ error: 'Invalid query' }, { status: 400 })
  }

  const { season, type } = query.data
  const supabase = await createClient()

  // Find the latest meeting for this season that has championship data
  // We derive standings from the report_json of the most recent ready report
  const { data: latestReport } = await supabase
    .from('race_reports')
    .select('report_json, meetings(grand_prix_name, round_number)')
    .eq('season_year', season)
    .eq('status', 'ready')
    .order('created_at', { ascending: false })
    .limit(1)
    .single()

  if (!latestReport?.report_json) {
    return NextResponse.json({ standings: [], season, type, source: 'empty' })
  }

  const reportJSON = latestReport.report_json as any

  if (type === 'drivers') {
    return NextResponse.json({
      standings: reportJSON.tables?.standingsImpactDrivers ?? [],
      season,
      type,
      asOf: reportJSON.meta?.grandPrix,
    })
  } else {
    return NextResponse.json({
      standings: reportJSON.tables?.standingsImpactTeams ?? [],
      season,
      type,
      asOf: reportJSON.meta?.grandPrix,
    })
  }
}

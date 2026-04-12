import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { z } from 'zod'

const QuerySchema = z.object({
  season: z.coerce.number().int().default(2025),
})

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl
  const query = QuerySchema.safeParse({ season: searchParams.get('season') })

  if (!query.success) {
    return NextResponse.json({ error: 'Invalid query' }, { status: 400 })
  }

  const supabase = await createClient()
  const { data: meetings, error } = await supabase
    .from('meetings')
    .select(`
      *,
      sessions(session_key, session_name, session_type, date_start, date_end),
      race_reports(id, status, share_slug, headline)
    `)
    .eq('season_year', query.data.season)
    .order('round_number', { ascending: true })

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json({ meetings: meetings ?? [], season: query.data.season })
}

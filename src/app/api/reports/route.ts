import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { z } from 'zod'

const QuerySchema = z.object({
  season: z.coerce.number().int().optional(),
  driver: z.coerce.number().int().optional(),
  team: z.string().optional(),
  q: z.string().optional(),
  limit: z.coerce.number().int().min(1).max(50).default(20),
  offset: z.coerce.number().int().min(0).default(0),
})

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl
  const query = QuerySchema.safeParse(Object.fromEntries(searchParams.entries()))

  if (!query.success) {
    return NextResponse.json({ error: 'Invalid query' }, { status: 400 })
  }

  const { season, q, limit, offset } = query.data
  const supabase = await createClient()

  let dbQuery = supabase
    .from('race_reports')
    .select(`
      id, title, headline, subheadline, summary, share_slug, status,
      season_year, generated_at, report_source, created_at,
      meetings(grand_prix_name, country_name, country_code, round_number, start_date, slug)
    `)
    .eq('status', 'ready')
    .eq('public_share_enabled', true)
    .order('generated_at', { ascending: false })
    .range(offset, offset + limit - 1)

  if (season) dbQuery = dbQuery.eq('season_year', season)

  if (q) {
    dbQuery = dbQuery.or(
      `headline.ilike.%${q}%,subheadline.ilike.%${q}%,title.ilike.%${q}%`
    )
  }

  const { data: reports, error, count } = await dbQuery

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json({ reports: reports ?? [], total: count ?? 0 })
}

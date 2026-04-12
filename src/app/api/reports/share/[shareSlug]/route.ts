import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ shareSlug: string }> }
) {
  const { shareSlug } = await params
  const supabase = await createClient()

  const { data: report, error } = await supabase
    .from('race_reports')
    .select(`
      id, title, headline, subheadline, summary, report_json,
      share_slug, status, report_source, generated_at, ai_provider,
      meetings(grand_prix_name, country_name, country_code, circuit_name, start_date, round_number)
    `)
    .eq('share_slug', shareSlug)
    .eq('status', 'ready')
    .eq('public_share_enabled', true)
    .single()

  if (error || !report) {
    return NextResponse.json({ error: 'Report not found' }, { status: 404 })
  }

  return NextResponse.json({ report })
}

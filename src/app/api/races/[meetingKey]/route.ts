import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ meetingKey: string }> }
) {
  const { meetingKey } = await params
  const supabase = await createClient()

  const { data: meeting, error } = await supabase
    .from('meetings')
    .select(`
      *,
      sessions(session_key, session_name, session_type, date_start, date_end),
      race_reports(id, status, share_slug, headline, subheadline, generated_at, report_source)
    `)
    .eq('meeting_key', parseInt(meetingKey))
    .single()

  if (error || !meeting) {
    return NextResponse.json({ error: 'Meeting not found' }, { status: 404 })
  }

  return NextResponse.json({ meeting })
}

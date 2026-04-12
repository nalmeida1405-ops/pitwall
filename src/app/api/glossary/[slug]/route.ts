import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params
  const supabase = await createClient()

  const { data: term, error } = await supabase
    .from('glossary_terms')
    .select('*')
    .eq('slug', decodeURIComponent(slug))
    .single()

  if (error || !term) {
    return NextResponse.json({ error: 'Term not found' }, { status: 404 })
  }

  return NextResponse.json({ term }, {
    headers: { 'Cache-Control': 'public, max-age=86400' },
  })
}

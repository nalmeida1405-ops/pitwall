import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import type { ReportJSON } from '@/types'
import ReportBody from '@/components/report/ReportBody'

export async function generateMetadata({ params }: { params: Promise<{ shareSlug: string }> }) {
  const { shareSlug } = await params
  const supabase = await createClient()
  const { data } = await supabase
    .from('race_reports')
    .select('headline, subheadline')
    .eq('share_slug', shareSlug)
    .eq('status', 'ready')
    .single()
  return {
    title: data?.headline ?? 'Race Report',
    description: data?.subheadline ?? undefined,
  }
}

export default async function ReportDetailPage({
  params,
}: {
  params: Promise<{ shareSlug: string }>
}) {
  const { shareSlug } = await params
  const supabase = await createClient()

  const [{ data: { user } }, { data: report, error }] = await Promise.all([
    supabase.auth.getUser(),
    supabase
      .from('race_reports')
      .select(`
        id, headline, subheadline, report_json, share_slug,
        report_source, generated_at, ai_provider,
        meetings(grand_prix_name, country_code, country_name, circuit_name, round_number, start_date)
      `)
      .eq('share_slug', shareSlug)
      .eq('status', 'ready')
      .single(),
  ])

  if (error || !report) notFound()

  // Check if user has bookmarked this report
  let isBookmarked = false
  if (user) {
    const { data: bookmark } = await supabase
      .from('report_bookmarks')
      .select('id')
      .eq('user_id', user.id)
      .eq('report_id', report.id)
      .single()
    isBookmarked = !!bookmark
  }

  const reportJSON = report.report_json as unknown as ReportJSON
  const meeting = report.meetings as any

  // Fetch glossary terms used in this report for tooltip enrichment
  const glossaryTermsUsed = reportJSON?.glossaryTermsUsed ?? []
  const { data: glossaryTerms } = glossaryTermsUsed.length > 0
    ? await supabase
        .from('glossary_terms')
        .select('slug, term, short_definition, long_definition, aliases')
        .in('slug', glossaryTermsUsed)
    : { data: [] }

  const shareUrl = `${process.env.NEXT_PUBLIC_APP_URL}/reports/${shareSlug}`

  return (
    <div>
      {/* Breadcrumb */}
      <div style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 20 }}>
        <Link href="/reports" style={{ color: 'var(--text-muted)', textDecoration: 'none' }}>
          Reports
        </Link>
        {' / '}
        <span>{meeting?.grand_prix_name}</span>
      </div>

      <ReportBody
        report={report}
        reportJSON={reportJSON}
        meeting={meeting}
        glossaryTerms={glossaryTerms ?? []}
        isBookmarked={isBookmarked}
        userId={user?.id ?? null}
        shareUrl={shareUrl}
      />
    </div>
  )
}

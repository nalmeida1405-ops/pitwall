import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import { formatShortDate, countryFlagEmoji } from '@/lib/utils'

export const metadata = { title: 'Race Reports' }

export default async function ReportsPage({
  searchParams,
}: {
  searchParams: Promise<{ season?: string; q?: string }>
}) {
  const { season, q } = await searchParams
  const supabase = await createClient()

  let query = supabase
    .from('race_reports')
    .select(`id, headline, subheadline, share_slug, generated_at, report_source, season_year, meetings(grand_prix_name, country_code, country_name, round_number, start_date)`)
    .eq('status', 'ready')
    .order('generated_at', { ascending: false })
    .limit(50)

  if (season) query = query.eq('season_year', parseInt(season))
  if (q) query = query.or(`headline.ilike.%${q}%,subheadline.ilike.%${q}%`)

  const { data: reports } = await query

  return (
    <div>
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontSize: 24, fontWeight: 500, marginBottom: 4 }}>Race Reports</h1>
        <p style={{ fontSize: 14, color: 'var(--text-muted)' }}>
          AI-powered analysis for every Grand Prix
        </p>
      </div>

      {/* Search */}
      <form style={{ marginBottom: 24 }}>
        <div style={{ display: 'flex', gap: 10 }}>
          <input
            name="q"
            defaultValue={q}
            placeholder="Search reports…"
            style={{
              flex: 1, maxWidth: 360, padding: '9px 14px', fontSize: 14,
              background: 'var(--bg-card)', border: '1px solid var(--border)',
              borderRadius: 'var(--radius-sm)', color: 'var(--text-primary)', outline: 'none',
            }}
          />
          <button type="submit" style={{
            background: 'var(--red)', color: '#fff', fontSize: 13, fontWeight: 500,
            padding: '9px 20px', borderRadius: 'var(--radius-sm)', border: 'none', cursor: 'pointer',
          }}>
            Search
          </button>
        </div>
      </form>

      {reports?.length === 0 ? (
        <div className="card" style={{ padding: 40, textAlign: 'center', color: 'var(--text-muted)' }}>
          {q ? `No reports found for "${q}"` : 'No reports available yet. Check back after the next race.'}
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {reports?.map((r: any) => {
            const m = r.meetings
            return (
              <Link
                key={r.id}
                href={`/reports/${r.share_slug}`}
                className="card card-interactive"
                style={{ padding: '18px 22px', display: 'grid', gridTemplateColumns: '1fr auto', gap: 16, textDecoration: 'none', color: 'inherit', alignItems: 'start' }}
              >
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                    <span style={{ fontSize: 16 }}>{countryFlagEmoji(m?.country_code ?? '')}</span>
                    <span style={{ fontSize: 11, fontWeight: 600, letterSpacing: 1.5, textTransform: 'uppercase', color: 'var(--red)' }}>
                      {m?.grand_prix_name} {r.season_year}
                    </span>
                    {r.report_source === 'fallback' && (
                      <span style={{ fontSize: 10, color: 'var(--text-muted)', background: 'var(--bg-subtle)', padding: '1px 6px', borderRadius: 3, border: '1px solid var(--border)' }}>
                        Auto-generated
                      </span>
                    )}
                  </div>
                  <div style={{ fontSize: 16, fontWeight: 500, lineHeight: 1.35, marginBottom: 6 }}>{r.headline}</div>
                  {r.subheadline && (
                    <div style={{ fontSize: 13, color: 'var(--text-muted)', lineHeight: 1.5 }}>{r.subheadline}</div>
                  )}
                </div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>
                  {r.generated_at ? formatShortDate(r.generated_at) : ''}
                </div>
              </Link>
            )
          })}
        </div>
      )}
    </div>
  )
}

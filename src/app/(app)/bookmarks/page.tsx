import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import { formatShortDate, countryFlagEmoji } from '@/lib/utils'

export const metadata = { title: 'Bookmarks' }

export default async function BookmarksPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const { data: bookmarks } = await supabase
    .from('report_bookmarks')
    .select(`
      id, created_at,
      race_reports(id, headline, subheadline, share_slug, generated_at, season_year,
        meetings(grand_prix_name, country_code))
    `)
    .eq('user_id', user!.id)
    .order('created_at', { ascending: false })

  return (
    <div>
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontSize: 24, fontWeight: 500, marginBottom: 4 }}>Bookmarks</h1>
        <p style={{ fontSize: 14, color: 'var(--text-muted)' }}>Your saved race reports</p>
      </div>

      {!bookmarks?.length ? (
        <div className="card" style={{ padding: 40, textAlign: 'center' }}>
          <div style={{ fontSize: 32, marginBottom: 12 }}>🔖</div>
          <p style={{ fontSize: 15, color: 'var(--text-secondary)', marginBottom: 16 }}>
            You haven&apos;t bookmarked any reports yet.
          </p>
          <Link href="/reports" style={{ color: 'var(--red)', textDecoration: 'none', fontSize: 14, fontWeight: 500 }}>
            Browse race reports →
          </Link>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {bookmarks.map((b: any) => {
            const r = b.race_reports
            const m = r?.meetings
            return (
              <Link
                key={b.id}
                href={`/reports/${r?.share_slug}`}
                className="card card-interactive"
                style={{ padding: '18px 22px', display: 'grid', gridTemplateColumns: '1fr auto', gap: 16, textDecoration: 'none', color: 'inherit', alignItems: 'start' }}
              >
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                    <span style={{ fontSize: 16 }}>{countryFlagEmoji(m?.country_code ?? '')}</span>
                    <span style={{ fontSize: 11, fontWeight: 600, letterSpacing: 1.5, textTransform: 'uppercase', color: 'var(--red)' }}>
                      {m?.grand_prix_name} {r?.season_year}
                    </span>
                  </div>
                  <div style={{ fontSize: 15, fontWeight: 500, lineHeight: 1.35 }}>{r?.headline}</div>
                </div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>
                  {formatShortDate(b.created_at)}
                </div>
              </Link>
            )
          })}
        </div>
      )}
    </div>
  )
}

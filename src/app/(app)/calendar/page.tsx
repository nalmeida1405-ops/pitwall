import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import { formatRaceDate, countryFlagEmoji, getRaceStatus } from '@/lib/utils'

export const metadata = { title: 'Calendar' }

export default async function CalendarPage() {
  const supabase = await createClient()

  const { data: meetings } = await supabase
    .from('meetings')
    .select(`
      meeting_key, grand_prix_name, country_name, country_code,
      circuit_name, start_date, end_date, round_number, slug,
      race_reports(id, status, share_slug, headline)
    `)
    .eq('season_year', 2025)
    .order('round_number', { ascending: true })

  const now = new Date()

  return (
    <div>
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontSize: 24, fontWeight: 500, marginBottom: 4 }}>Calendar</h1>
        <p style={{ fontSize: 14, color: 'var(--text-muted)' }}>2025 Formula 1 Season</p>
      </div>

      {!meetings?.length ? (
        <div className="card" style={{ padding: 40, textAlign: 'center', color: 'var(--text-muted)' }}>
          Calendar data is loading — check back shortly.
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {meetings.map((m: any) => {
            const status = getRaceStatus(m.start_date, m.end_date)
            const report = m.race_reports?.[0]
            const isNext = status === 'upcoming' && !meetings.slice(0, meetings.indexOf(m)).some((mm: any) => getRaceStatus(mm.start_date, mm.end_date) === 'upcoming')

            return (
              <Link
                key={m.meeting_key}
                href={`/races/${m.meeting_key}`}
                className="card card-interactive"
                style={{
                  padding: '16px 20px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 16,
                  textDecoration: 'none',
                  color: 'inherit',
                  opacity: status === 'completed' ? 0.8 : 1,
                  borderLeft: isNext ? '3px solid var(--red)' : '1px solid var(--border)',
                }}
              >
                {/* Round */}
                <div style={{
                  width: 36, height: 36, borderRadius: '50%',
                  background: status === 'completed' ? 'var(--bg-subtle)' : isNext ? 'var(--red)' : 'var(--bg-subtle)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 13, fontWeight: 600, flexShrink: 0,
                  color: isNext ? '#fff' : 'var(--text-muted)',
                  border: '1px solid var(--border)',
                }}>
                  {m.round_number}
                </div>

                {/* Flag */}
                <div style={{ fontSize: 24, flexShrink: 0 }}>
                  {countryFlagEmoji(m.country_code)}
                </div>

                {/* Info */}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                    <span style={{ fontSize: 15, fontWeight: 500 }}>{m.grand_prix_name}</span>
                    {isNext && (
                      <span style={{
                        fontSize: 10, fontWeight: 600, letterSpacing: 1,
                        textTransform: 'uppercase', color: 'var(--red)',
                        background: 'var(--red-muted)', border: '1px solid rgba(232,48,43,0.2)',
                        padding: '2px 7px', borderRadius: 3,
                      }}>
                        Next race
                      </span>
                    )}
                    {status === 'live' && (
                      <span style={{
                        fontSize: 10, fontWeight: 600, letterSpacing: 1,
                        textTransform: 'uppercase', color: '#229971',
                        background: 'rgba(34,153,113,0.1)', padding: '2px 7px', borderRadius: 3,
                      }}>
                        Live
                      </span>
                    )}
                  </div>
                  <div style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 2 }}>
                    {m.circuit_name} · {formatRaceDate(m.start_date, m.end_date)}
                  </div>
                  {report?.status === 'ready' && report.headline && (
                    <div style={{
                      fontSize: 12, color: 'var(--text-secondary)', marginTop: 4,
                      overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                    }}>
                      📊 {report.headline}
                    </div>
                  )}
                </div>

                {/* Status */}
                <div style={{ flexShrink: 0, textAlign: 'right' }}>
                  {status === 'completed' && report?.status === 'ready' ? (
                    <span style={{
                      fontSize: 11, fontWeight: 500, color: 'var(--red)',
                      background: 'var(--red-muted)', padding: '3px 10px',
                      borderRadius: 4, border: '1px solid rgba(232,48,43,0.2)',
                    }}>
                      Report ready
                    </span>
                  ) : status === 'completed' ? (
                    <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>Completed</span>
                  ) : status === 'upcoming' ? (
                    <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>Upcoming</span>
                  ) : null}
                </div>
              </Link>
            )
          })}
        </div>
      )}
    </div>
  )
}

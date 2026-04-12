import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { formatDate, countryFlagEmoji, getTeamColor } from '@/lib/utils'
import { TeamBadge, PositionBadge } from '@/components/ui/badges'

export async function generateMetadata({ params }: { params: Promise<{ meetingKey: string }> }) {
  const { meetingKey } = await params
  const supabase = await createClient()
  const { data } = await supabase
    .from('meetings')
    .select('grand_prix_name, season_year')
    .eq('meeting_key', meetingKey)
    .single()
  return { title: data ? `${data.grand_prix_name} ${data.season_year}` : 'Race' }
}

export default async function RaceDetailPage({
  params,
}: {
  params: Promise<{ meetingKey: string }>
}) {
  const { meetingKey } = await params
  const supabase = await createClient()

  const { data: meeting, error } = await supabase
    .from('meetings')
    .select(`
      *,
      sessions(session_key, session_name, session_type, date_start, date_end),
      race_reports(id, status, share_slug, headline, subheadline, report_source, generated_at, report_json)
    `)
    .eq('meeting_key', meetingKey)
    .single()

  if (error || !meeting) notFound()

  const sessions = (meeting.sessions as any[]) ?? []
  const raceSession = sessions.find((s: any) => s.session_name === 'Race')
  const report = (meeting.race_reports as any[])?.[0]
  const reportJSON = report?.report_json as any

  const sessions_ordered = ['Practice 1', 'Practice 2', 'Practice 3', 'Sprint Qualifying', 'Sprint', 'Qualifying', 'Race']
  const sortedSessions = sessions.sort((a: any, b: any) =>
    sessions_ordered.indexOf(a.session_name) - sessions_ordered.indexOf(b.session_name)
  )

  return (
    <div>
      {/* Breadcrumb */}
      <div style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 20 }}>
        <Link href="/calendar" style={{ color: 'var(--text-muted)', textDecoration: 'none' }}>
          Calendar
        </Link>
        {' / '}
        <span>{meeting.grand_prix_name}</span>
      </div>

      {/* Header */}
      <div style={{ marginBottom: 28 }}>
        <div style={{ fontSize: 36, marginBottom: 8 }}>
          {countryFlagEmoji(meeting.country_code)}
        </div>
        <h1 style={{ fontSize: 26, fontWeight: 500, marginBottom: 4 }}>{meeting.grand_prix_name}</h1>
        <p style={{ fontSize: 14, color: 'var(--text-muted)' }}>
          {meeting.circuit_name} · {meeting.country_name} ·{' '}
          {formatDate(meeting.start_date)} – {formatDate(meeting.end_date)}
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 280px', gap: 20, alignItems: 'start' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* Sessions */}
          <div className="card" style={{ padding: 20 }}>
            <h2 style={{ fontSize: 15, fontWeight: 500, marginBottom: 14 }}>Session Schedule</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {sortedSessions.map((s: any) => {
                const isRace = s.session_name === 'Race'
                const isPast = s.date_end && new Date(s.date_end) < new Date()
                return (
                  <div
                    key={s.session_key}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      padding: '10px 14px',
                      background: isRace ? 'var(--red-subtle)' : 'var(--bg-subtle)',
                      border: `1px solid ${isRace ? 'rgba(232,48,43,0.2)' : 'var(--border)'}`,
                      borderRadius: 'var(--radius-sm)',
                    }}
                  >
                    <div>
                      <span style={{ fontSize: 14, fontWeight: isRace ? 500 : 400, color: isRace ? 'var(--red)' : 'var(--text-primary)' }}>
                        {s.session_name}
                      </span>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
                        {formatDate(s.date_start, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
                      </div>
                      {isPast && (
                        <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Completed</div>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Race results from report */}
          {reportJSON?.tables?.results?.length > 0 && (
            <div className="card" style={{ overflow: 'hidden' }}>
              <div style={{ padding: '18px 20px 14px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h2 style={{ fontSize: 15, fontWeight: 500 }}>Race Result</h2>
                {report?.share_slug && (
                  <Link href={`/reports/${report.share_slug}`} style={{ fontSize: 13, color: 'var(--red)', textDecoration: 'none' }}>
                    Full report →
                  </Link>
                )}
              </div>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--border)' }}>
                    {['Pos', 'Driver', 'Team', 'Grid', 'Points'].map((h) => (
                      <th key={h} style={{
                        padding: '8px 14px', textAlign: h === 'Points' ? 'right' : 'left',
                        fontSize: 11, fontWeight: 600, letterSpacing: 0.5,
                        textTransform: 'uppercase', color: 'var(--text-muted)',
                      }}>
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {reportJSON.tables.results.slice(0, 10).map((r: any) => (
                    <tr key={r.driverNumber} style={{ borderBottom: '1px solid var(--border)' }}>
                      <td style={{ padding: '10px 14px' }}>
                        <PositionBadge position={r.position} />
                      </td>
                      <td style={{ padding: '10px 14px', fontSize: 13, fontWeight: 500 }}>
                        <Link href={`/drivers/${r.driverNumber}`} style={{ textDecoration: 'none', color: 'inherit' }}>
                          {r.driverName}
                        </Link>
                      </td>
                      <td style={{ padding: '10px 14px' }}>
                        <TeamBadge teamName={r.teamName} colour={r.teamColour} size="sm" />
                      </td>
                      <td style={{ padding: '10px 14px', fontSize: 13, color: 'var(--text-muted)' }}>
                        P{r.gridPosition}
                      </td>
                      <td style={{ padding: '10px 14px', textAlign: 'right', fontSize: 13, fontWeight: 500 }}>
                        {r.points > 0 ? r.points : '–'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {report?.status === 'ready' ? (
            <div
              className="card"
              style={{
                padding: 20,
                borderLeft: '3px solid var(--red)',
              }}
            >
              <div style={{ fontSize: 11, fontWeight: 600, letterSpacing: 1.5, textTransform: 'uppercase', color: 'var(--red)', marginBottom: 10 }}>
                AI Race Report
              </div>
              <p style={{ fontSize: 14, fontWeight: 500, lineHeight: 1.4, marginBottom: 12, color: 'var(--text-primary)' }}>
                {report.headline}
              </p>
              <Link
                href={`/reports/${report.share_slug}`}
                style={{
                  display: 'block', background: 'var(--red)', color: '#fff',
                  textAlign: 'center', padding: '10px', borderRadius: 'var(--radius-sm)',
                  textDecoration: 'none', fontSize: 13, fontWeight: 500,
                }}
              >
                Read full report
              </Link>
            </div>
          ) : (
            <div className="card" style={{ padding: 20 }}>
              <div style={{ fontSize: 11, fontWeight: 600, letterSpacing: 1.5, textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: 10 }}>
                AI Race Report
              </div>
              <p style={{ fontSize: 13, color: 'var(--text-muted)', lineHeight: 1.5 }}>
                The AI race report will be available by the morning after the race.
              </p>
            </div>
          )}

          {/* Podium */}
          {reportJSON?.podium?.length > 0 && (
            <div className="card" style={{ padding: 20 }}>
              <h3 style={{ fontSize: 13, fontWeight: 500, marginBottom: 14, color: 'var(--text-muted)' }}>
                PODIUM
              </h3>
              {reportJSON.podium.slice(0, 3).map((p: any) => (
                <div key={p.position} style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
                  <span style={{ fontSize: 18 }}>
                    {p.position === 1 ? '🥇' : p.position === 2 ? '🥈' : '🥉'}
                  </span>
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 500 }}>{p.driverName}</div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{p.teamName}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

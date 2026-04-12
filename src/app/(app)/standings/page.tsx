import { createClient } from '@/lib/supabase/server'
import { getTeamColor } from '@/lib/utils'

export const metadata = { title: 'Standings' }

export default async function StandingsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  // Get latest ready report for standings data
  const { data: latestReport } = await supabase
    .from('race_reports')
    .select('report_json, meetings(grand_prix_name, round_number)')
    .eq('status', 'ready')
    .eq('season_year', 2025)
    .order('generated_at', { ascending: false })
    .limit(1)
    .single()

  const reportJSON = latestReport?.report_json as any
  const driverStandings = reportJSON?.tables?.standingsImpactDrivers ?? []
  const teamStandings = reportJSON?.tables?.standingsImpactTeams ?? []
  const asOf = (latestReport?.meetings as any)?.grand_prix_name

  // Get user's favourite drivers/teams for highlighting
  const [{ data: favDrivers }, { data: favTeams }] = await Promise.all([
    supabase.from('user_favorite_drivers').select('driver_number').eq('user_id', user!.id),
    supabase.from('user_favorite_teams').select('team_name').eq('user_id', user!.id),
  ])

  const favDriverNums = new Set(favDrivers?.map((f: any) => f.driver_number) ?? [])
  const favTeamNames = new Set(favTeams?.map((f: any) => f.team_name) ?? [])

  return (
    <div>
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontSize: 24, fontWeight: 500, marginBottom: 4 }}>Standings</h1>
        {asOf && (
          <p style={{ fontSize: 14, color: 'var(--text-muted)' }}>
            2025 Season · After {asOf}
          </p>
        )}
      </div>

      {!driverStandings.length ? (
        <div className="card" style={{ padding: 40, textAlign: 'center', color: 'var(--text-muted)' }}>
          Standings will appear here after the first race report is generated.
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: 20 }}>
          {/* Driver standings */}
          <div className="card" style={{ overflow: 'hidden' }}>
            <div style={{ padding: '18px 20px 14px', borderBottom: '1px solid var(--border)' }}>
              <h2 style={{ fontSize: 15, fontWeight: 500 }}>Drivers&apos; Championship</h2>
            </div>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border)' }}>
                  {['Pos', 'Driver', 'Team', 'Pts'].map((h) => (
                    <th key={h} style={{
                      padding: '10px 16px', textAlign: h === 'Pts' ? 'right' : 'left',
                      fontSize: 11, fontWeight: 600, letterSpacing: 0.8,
                      textTransform: 'uppercase', color: 'var(--text-muted)',
                    }}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {driverStandings.map((d: any) => {
                  const isFav = favDriverNums.has(d.driverNumber)
                  return (
                    <tr
                      key={d.driverNumber}
                      style={{
                        borderBottom: '1px solid var(--border)',
                        background: isFav ? 'var(--red-subtle)' : 'transparent',
                      }}
                    >
                      <td style={{ padding: '11px 16px', fontSize: 13, color: d.position <= 3 ? 'var(--text-primary)' : 'var(--text-muted)', fontWeight: d.position <= 3 ? 600 : 400 }}>
                        {d.position <= 3 ? ['🥇','🥈','🥉'][d.position - 1] : d.position}
                      </td>
                      <td style={{ padding: '11px 16px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          {isFav && <span style={{ fontSize: 10, color: 'var(--red)' }}>★</span>}
                          <div>
                            <div style={{ fontSize: 13, fontWeight: 500 }}>{d.driverName}</div>
                            <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{d.nameAcronym}</div>
                          </div>
                        </div>
                      </td>
                      <td style={{ padding: '11px 16px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                          <div style={{
                            width: 3, height: 14, borderRadius: 1,
                            background: getTeamColor(d.teamName), flexShrink: 0,
                          }} />
                          <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{d.teamName}</span>
                        </div>
                      </td>
                      <td style={{ padding: '11px 16px', textAlign: 'right', fontSize: 13, fontWeight: 600 }}>
                        {d.points}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>

          {/* Constructor standings */}
          <div className="card" style={{ overflow: 'hidden' }}>
            <div style={{ padding: '18px 20px 14px', borderBottom: '1px solid var(--border)' }}>
              <h2 style={{ fontSize: 15, fontWeight: 500 }}>Constructors&apos; Championship</h2>
            </div>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border)' }}>
                  {['Pos', 'Team', 'Points'].map((h) => (
                    <th key={h} style={{
                      padding: '10px 16px', textAlign: h === 'Points' ? 'right' : 'left',
                      fontSize: 11, fontWeight: 600, letterSpacing: 0.8,
                      textTransform: 'uppercase', color: 'var(--text-muted)',
                    }}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {teamStandings.map((t: any) => {
                  const isFav = favTeamNames.has(t.teamName)
                  const color = getTeamColor(t.teamName)
                  const maxPts = teamStandings[0]?.points || 1
                  const pct = (t.points / maxPts) * 100
                  return (
                    <tr
                      key={t.teamName}
                      style={{
                        borderBottom: '1px solid var(--border)',
                        background: isFav ? 'var(--red-subtle)' : 'transparent',
                      }}
                    >
                      <td style={{ padding: '11px 16px', fontSize: 13, color: t.position <= 3 ? 'var(--text-primary)' : 'var(--text-muted)', fontWeight: t.position <= 3 ? 600 : 400 }}>
                        {t.position <= 3 ? ['🥇','🥈','🥉'][t.position - 1] : t.position}
                      </td>
                      <td style={{ padding: '11px 16px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          {isFav && <span style={{ fontSize: 10, color: 'var(--red)' }}>★</span>}
                          <div
                            style={{
                              width: 4, height: 16, borderRadius: 2,
                              background: color, flexShrink: 0,
                            }}
                          />
                          <span style={{ fontSize: 13, fontWeight: 500 }}>{t.teamName}</span>
                        </div>
                        <div style={{
                          height: 3, borderRadius: 2, background: 'var(--border)',
                          marginTop: 6, marginLeft: 12, overflow: 'hidden',
                        }}>
                          <div style={{ height: '100%', width: `${pct}%`, background: color, borderRadius: 2, transition: 'width 0.5s ease' }} />
                        </div>
                      </td>
                      <td style={{ padding: '11px 16px', textAlign: 'right', fontSize: 13, fontWeight: 600 }}>
                        {t.points}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}

import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { formatDate, countryFlagEmoji, getTeamColor } from '@/lib/utils'
import { TeamBadge } from '@/components/ui/badges'
import { getDriversForSession, getSessions, getLaps } from '@/lib/openf1/client'

export async function generateMetadata({ params }: { params: Promise<{ meetingKey: string }> }) {
  const { meetingKey } = await params
  const supabase = await createClient()
  const { data } = await supabase.from('meetings').select('grand_prix_name').eq('meeting_key', meetingKey).single()
  return { title: data ? `${data.grand_prix_name} — Qualifying` : 'Qualifying' }
}

export default async function QualifyingPage({ params }: { params: Promise<{ meetingKey: string }> }) {
  const { meetingKey } = await params
  const supabase = await createClient()

  const { data: meeting, error } = await supabase
    .from('meetings')
    .select('*, sessions(session_key, session_name, session_type, date_start, date_end)')
    .eq('meeting_key', parseInt(meetingKey))
    .single()

  if (error || !meeting) notFound()

    // Find qualifying session
  const sessions = (meeting.sessions as any[]) ?? []
  const qualiSession = sessions.find((s: any) =>
    ['Qualifying', 'Sprint Qualifying'].includes(s.session_name)
  )

  // Fetch lap times for qualifying
  let qualiLaps: any[] = []
  let drivers: any[] = []

  if (qualiSession) {
    try {
      const [rawDrivers, rawLaps] = await Promise.all([
        getDriversForSession(qualiSession.session_key),
        getLaps(qualiSession.session_key),
      ])
      drivers = rawDrivers
      qualiLaps = rawLaps.filter((l) => l.lap_duration != null && l.lap_duration > 60)
    } catch {
      // OpenF1 may not have data for all sessions
    }
  }

  // Build grid: best lap per driver
  const driverMap = new Map(drivers.map((d) => [d.driver_number, d]))
  const bestLaps = new Map<number, number>()

  for (const lap of qualiLaps) {
    const current = bestLaps.get(lap.driver_number)
    if (!current || lap.lap_duration < current) {
      bestLaps.set(lap.driver_number, lap.lap_duration)
    }
  }

  const grid = Array.from(bestLaps.entries())
    .sort((a, b) => a[1] - b[1])
    .map(([driverNumber, bestTime], idx) => {
      const driver = driverMap.get(driverNumber)
      const poleDelta = idx === 0 ? 0 : bestTime - (Array.from(bestLaps.values()).sort((a, b) => a - b)[0])
      return { position: idx + 1, driverNumber, driver, bestTime, poleDelta }
    })

  function formatLap(s: number): string {
    const mins = Math.floor(s / 60)
    const secs = (s % 60).toFixed(3).padStart(6, '0')
    return `${mins}:${secs}`
  }

  return (
    <div>
      <div style={{ marginBottom: 16 }}>
        <Link href={`/races/${meetingKey}`} style={{ fontSize: 13, color: 'var(--text-muted)', textDecoration: 'none' }}>
          ← {meeting.grand_prix_name}
        </Link>
      </div>

      <div style={{ marginBottom: 24 }}>
        <div style={{ fontSize: 28, marginBottom: 8 }}>{countryFlagEmoji(meeting.country_code)}</div>
        <h1 style={{ fontSize: 24, fontWeight: 500, marginBottom: 4 }}>Qualifying Analysis</h1>
        <p style={{ fontSize: 14, color: 'var(--text-muted)' }}>
          {meeting.grand_prix_name} · {qualiSession ? formatDate(qualiSession.date_start) : '2025'}
        </p>
      </div>

      {!qualiSession ? (
        <div className="card" style={{ padding: 40, textAlign: 'center', color: 'var(--text-muted)' }}>
          No qualifying session found for this race weekend.
        </div>
      ) : grid.length === 0 ? (
        <div className="card" style={{ padding: 40, textAlign: 'center', color: 'var(--text-muted)' }}>
          Qualifying data not yet available — check back after the session.
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 280px', gap: 16, alignItems: 'start' }}>
          {/* Main qualifying table */}
          <div className="card" style={{ overflow: 'hidden' }}>
            <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)' }}>
              <h2 style={{ fontSize: 15, fontWeight: 500 }}>Best qualifying laps</h2>
            </div>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border)' }}>
                  {['P', 'Driver', 'Team', 'Best lap', 'Gap to pole'].map((h) => (
                    <th key={h} style={{ padding: '9px 14px', textAlign: h === 'Gap to pole' || h === 'Best lap' ? 'right' : 'left', fontSize: 11, fontWeight: 600, letterSpacing: 0.5, textTransform: 'uppercase', color: 'var(--text-muted)' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {grid.map((row) => (
                  <tr key={row.driverNumber} style={{ borderBottom: '1px solid var(--border)', background: row.position === 1 ? 'var(--red-subtle)' : 'transparent' }}>
                    <td style={{ padding: '11px 14px', fontSize: 14, fontWeight: row.position <= 3 ? 600 : 400, color: row.position <= 3 ? 'var(--text-primary)' : 'var(--text-muted)' }}>
                      {row.position <= 3 ? ['🥇','🥈','🥉'][row.position - 1] : row.position}
                    </td>
                    <td style={{ padding: '11px 14px' }}>
                      <Link href={`/drivers/${row.driverNumber}`} style={{ textDecoration: 'none', color: 'inherit', fontSize: 14, fontWeight: 500 }}>
                        {row.driver?.full_name ?? `#${row.driverNumber}`}
                      </Link>
                    </td>
                    <td style={{ padding: '11px 14px' }}>
                      <TeamBadge teamName={row.driver?.team_name ?? ''} size="sm" />
                    </td>
                    <td style={{ padding: '11px 14px', textAlign: 'right', fontVariantNumeric: 'tabular-nums', fontSize: 13, fontWeight: row.position === 1 ? 600 : 400, color: row.position === 1 ? 'var(--red)' : 'var(--text-primary)' }}>
                      {formatLap(row.bestTime)}
                    </td>
                    <td style={{ padding: '11px 14px', textAlign: 'right', fontVariantNumeric: 'tabular-nums', fontSize: 13, color: row.poleDelta === 0 ? 'var(--red)' : 'var(--text-muted)' }}>
                      {row.poleDelta === 0 ? 'POLE' : `+${row.poleDelta.toFixed(3)}s`}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Sidebar - gap visualisation */}
          <div className="card" style={{ padding: 20 }}>
            <h3 style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-muted)', marginBottom: 16, textTransform: 'uppercase', letterSpacing: 1 }}>Gap to pole</h3>
            {grid.slice(0, 10).map((row) => {
              const maxGap = grid[Math.min(grid.length - 1, 9)].poleDelta || 1
              const pct = row.poleDelta === 0 ? 100 : Math.max(5, 100 - (row.poleDelta / maxGap) * 100)
              const color = getTeamColor(row.driver?.team_name ?? '')
              return (
                <div key={row.driverNumber} style={{ marginBottom: 10 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 3 }}>
                    <span style={{ fontSize: 12, fontWeight: 500 }}>{row.driver?.name_acronym ?? `#${row.driverNumber}`}</span>
                    <span style={{ fontSize: 11, color: 'var(--text-muted)', fontVariantNumeric: 'tabular-nums' }}>
                      {row.poleDelta === 0 ? 'POLE' : `+${row.poleDelta.toFixed(3)}s`}
                    </span>
                  </div>
                  <div style={{ height: 4, background: 'var(--bg-subtle)', borderRadius: 2, overflow: 'hidden' }}>
                    <div style={{ height: '100%', width: `${pct}%`, background: color, borderRadius: 2, transition: 'width 0.5s ease' }} />
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}

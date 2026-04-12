import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import { countryFlagEmoji, formatLapTime, getTeamColor } from '@/lib/utils'
import { TeamBadge, TyreChip } from '@/components/ui/badges'

export const metadata = { title: 'Race Stats' }

export default async function StatsPage({
  searchParams,
}: {
  searchParams: Promise<{ report?: string; view?: string }>
}) {
  const { report: reportSlug, view = 'pace' } = await searchParams
  const supabase = await createClient()

  // Load all ready reports for selector
  const { data: reports } = await supabase
    .from('race_reports')
    .select('id, share_slug, headline, meetings(grand_prix_name, country_code, round_number)')
    .eq('status', 'ready')
    .order('created_at', { ascending: false })
    .limit(30)

  // Load selected report
  const selectedSlug = reportSlug ?? reports?.[0]?.share_slug
  const { data: selectedReport } = selectedSlug
    ? await supabase
        .from('race_reports')
        .select('report_json, meetings(grand_prix_name, country_code, round_number, circuit_name)')
        .eq('share_slug', selectedSlug)
        .eq('status', 'ready')
        .single()
    : { data: null }

  const json = selectedReport?.report_json as any
  const meeting = selectedReport?.meetings as any
  const views = ['pace', 'stints', 'pit-stops', 'results']

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontSize: 24, fontWeight: 500, marginBottom: 4 }}>Race Stats</h1>
        <p style={{ fontSize: 14, color: 'var(--text-muted)' }}>Detailed data tables for every Grand Prix</p>
      </div>

      {/* Race selector */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 20, alignItems: 'center', flexWrap: 'wrap' }}>
        <form style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          <select name="report" defaultValue={selectedSlug ?? ''} onChange={(e) => {}} style={{ padding: '9px 14px', fontSize: 14, background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', color: 'var(--text-primary)', cursor: 'pointer' }}>
            {reports?.map((r: any) => (
              <option key={r.id} value={r.share_slug}>
                {countryFlagEmoji(r.meetings?.country_code ?? '')} R{r.meetings?.round_number} — {r.meetings?.grand_prix_name}
              </option>
            ))}
          </select>
          <input type="hidden" name="view" value={view} />
          <button type="submit" style={{ padding: '9px 18px', fontSize: 13, fontWeight: 500, background: 'var(--red)', color: '#fff', border: 'none', borderRadius: 'var(--radius-sm)', cursor: 'pointer' }}>
            Load
          </button>
        </form>
        {meeting && (
          <span style={{ fontSize: 14, color: 'var(--text-muted)' }}>
            {countryFlagEmoji(meeting.country_code)} {meeting.grand_prix_name} · {meeting.circuit_name}
          </span>
        )}
      </div>

      {!json ? (
        <div className="card" style={{ padding: 40, textAlign: 'center', color: 'var(--text-muted)' }}>
          No race data available yet. Stats appear after race reports are generated.
        </div>
      ) : (
        <>
          {/* View tabs */}
          <div style={{ display: 'flex', gap: 0, marginBottom: 20, borderBottom: '1px solid var(--border)' }}>
            {views.map((v) => (
              <Link
                key={v}
                href={`/stats?report=${selectedSlug}&view=${v}`}
                style={{ padding: '10px 18px', fontSize: 13, fontWeight: 500, textDecoration: 'none', color: view === v ? 'var(--red)' : 'var(--text-secondary)', borderBottom: `2px solid ${view === v ? 'var(--red)' : 'transparent'}`, marginBottom: -1 }}
              >
                {v === 'pace' ? 'Lap Pace' : v === 'pit-stops' ? 'Pit Stops' : v.charAt(0).toUpperCase() + v.slice(1)}
              </Link>
            ))}
          </div>

          {/* Pace table */}
          {view === 'pace' && json.charts?.lapPaceComparison?.series?.length > 0 && (
            <div className="card" style={{ overflow: 'hidden' }}>
              <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)' }}>
                <h2 style={{ fontSize: 15, fontWeight: 500 }}>Lap pace comparison</h2>
                {json.charts.lapPaceComparison.caption && (
                  <p style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 4 }}>{json.charts.lapPaceComparison.caption}</p>
                )}
              </div>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--border)' }}>
                    {['Driver', 'Team', 'Avg lap', 'Best lap', 'Consistency', 'Laps'].map((h) => (
                      <th key={h} style={{ padding: '9px 14px', textAlign: h === 'Avg lap' || h === 'Best lap' || h === 'Consistency' || h === 'Laps' ? 'right' : 'left', fontSize: 11, fontWeight: 600, letterSpacing: 0.5, textTransform: 'uppercase', color: 'var(--text-muted)' }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {json.charts.lapPaceComparison.series
                    .sort((a: any, b: any) => a.avgTime - b.avgTime)
                    .map((s: any, idx: number) => (
                      <tr key={s.driverNumber} style={{ borderBottom: '1px solid var(--border)', background: idx === 0 ? 'var(--red-subtle)' : 'transparent' }}>
                        <td style={{ padding: '11px 14px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            <span style={{ width: 3, height: 14, borderRadius: 1, background: s.teamColour || getTeamColor(s.teamName), flexShrink: 0 }} />
                            <Link href={`/drivers/${s.driverNumber}`} style={{ textDecoration: 'none', color: 'inherit', fontSize: 14, fontWeight: 500 }}>{s.driverName}</Link>
                          </div>
                        </td>
                        <td style={{ padding: '11px 14px' }}><TeamBadge teamName={s.teamName} colour={s.teamColour} size="sm" /></td>
                        <td style={{ padding: '11px 14px', textAlign: 'right', fontVariantNumeric: 'tabular-nums', fontSize: 13 }}>{formatLapTime(s.avgTime)}</td>
                        <td style={{ padding: '11px 14px', textAlign: 'right', fontVariantNumeric: 'tabular-nums', fontSize: 13, fontWeight: idx === 0 ? 600 : 400, color: idx === 0 ? 'var(--red)' : 'inherit' }}>{formatLapTime(s.bestTime)}</td>
                        <td style={{ padding: '11px 14px', textAlign: 'right', fontSize: 13 }}>
                          <ConsistencyBar value={s.consistencyScore ?? 0} />
                        </td>
                        <td style={{ padding: '11px 14px', textAlign: 'right', fontSize: 13, color: 'var(--text-muted)' }}>{s.laps?.length ?? 0}</td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Stints table */}
          {view === 'stints' && json.charts?.stintBreakdown?.rows?.length > 0 && (
            <div className="card" style={{ overflow: 'hidden' }}>
              <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)' }}>
                <h2 style={{ fontSize: 15, fontWeight: 500 }}>Tyre stints</h2>
                {json.charts.stintBreakdown.caption && <p style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 4 }}>{json.charts.stintBreakdown.caption}</p>}
              </div>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--border)' }}>
                    {['Driver', 'Stint', 'Compound', 'Laps', 'Lap start', 'Lap end', 'Tyre age'].map((h) => (
                      <th key={h} style={{ padding: '9px 14px', textAlign: 'left', fontSize: 11, fontWeight: 600, letterSpacing: 0.5, textTransform: 'uppercase', color: 'var(--text-muted)' }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {json.charts.stintBreakdown.rows.flatMap((row: any) =>
                    row.stints.map((stint: any) => (
                      <tr key={`${row.driverNumber}-${stint.stintNumber}`} style={{ borderBottom: '1px solid var(--border)' }}>
                        <td style={{ padding: '10px 14px', fontSize: 13, fontWeight: 500 }}>
                          <Link href={`/drivers/${row.driverNumber}`} style={{ textDecoration: 'none', color: 'inherit' }}>{row.driverName}</Link>
                        </td>
                        <td style={{ padding: '10px 14px', fontSize: 13, color: 'var(--text-muted)' }}>#{stint.stintNumber}</td>
                        <td style={{ padding: '10px 14px' }}><TyreChip compound={stint.compound} size="sm" /></td>
                        <td style={{ padding: '10px 14px', fontSize: 13 }}>{stint.lapCount}</td>
                        <td style={{ padding: '10px 14px', fontSize: 13, color: 'var(--text-muted)' }}>{stint.lapStart}</td>
                        <td style={{ padding: '10px 14px', fontSize: 13, color: 'var(--text-muted)' }}>{stint.lapEnd}</td>
                        <td style={{ padding: '10px 14px', fontSize: 13, color: 'var(--text-muted)' }}>{stint.tyreAge} laps old</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}

          {/* Pit stops table */}
          {view === 'pit-stops' && json.charts?.pitStopSummary?.rows?.length > 0 && (
            <div className="card" style={{ overflow: 'hidden' }}>
              <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)' }}>
                <h2 style={{ fontSize: 15, fontWeight: 500 }}>Pit stop times</h2>
                {json.charts.pitStopSummary.caption && <p style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 4 }}>{json.charts.pitStopSummary.caption}</p>}
              </div>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--border)' }}>
                    {['Driver', 'Team', 'Stop', 'Lap', 'Duration'].map((h) => (
                      <th key={h} style={{ padding: '9px 14px', textAlign: h === 'Duration' ? 'right' : 'left', fontSize: 11, fontWeight: 600, letterSpacing: 0.5, textTransform: 'uppercase', color: 'var(--text-muted)' }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {json.charts.pitStopSummary.rows
                    .flatMap((row: any) =>
                      row.stops.map((stop: any, si: number) => ({ ...row, stop, si }))
                    )
                    .sort((a: any, b: any) => a.stop.stopDuration - b.stop.stopDuration)
                    .map((row: any, idx: number) => (
                      <tr key={`${row.driverNumber}-${row.si}`} style={{ borderBottom: '1px solid var(--border)' }}>
                        <td style={{ padding: '10px 14px', fontSize: 13, fontWeight: 500 }}>
                          <Link href={`/drivers/${row.driverNumber}`} style={{ textDecoration: 'none', color: 'inherit' }}>{row.driverName}</Link>
                        </td>
                        <td style={{ padding: '10px 14px' }}><TeamBadge teamName={row.teamName} size="sm" /></td>
                        <td style={{ padding: '10px 14px', fontSize: 13, color: 'var(--text-muted)' }}>Stop {row.si + 1}</td>
                        <td style={{ padding: '10px 14px', fontSize: 13, color: 'var(--text-muted)' }}>Lap {row.stop.lapNumber}</td>
                        <td style={{ padding: '10px 14px', textAlign: 'right', fontSize: 13, fontWeight: idx === 0 ? 600 : 400, color: idx === 0 ? '#229971' : row.stop.stopDuration < 2.5 ? '#229971' : 'var(--text-primary)', fontVariantNumeric: 'tabular-nums' }}>
                          {row.stop.stopDuration.toFixed(1)}s
                          {idx === 0 && <span style={{ fontSize: 10, marginLeft: 4, color: '#229971' }}>fastest</span>}
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Full results */}
          {view === 'results' && json.tables?.results?.length > 0 && (
            <div className="card" style={{ overflow: 'hidden' }}>
              <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)' }}>
                <h2 style={{ fontSize: 15, fontWeight: 500 }}>Full race classification</h2>
              </div>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--border)' }}>
                    {['Pos', 'Driver', 'Team', 'Grid', '±', 'Gap', 'Pts'].map((h) => (
                      <th key={h} style={{ padding: '9px 14px', textAlign: h === 'Pts' || h === 'Gap' ? 'right' : 'left', fontSize: 11, fontWeight: 600, letterSpacing: 0.5, textTransform: 'uppercase', color: 'var(--text-muted)' }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {json.tables.results.map((r: any) => {
                    const gain = r.gridPosition - r.position
                    return (
                      <tr key={r.driverNumber} style={{ borderBottom: '1px solid var(--border)' }}>
                        <td style={{ padding: '10px 14px', fontSize: 13, fontWeight: r.position <= 3 ? 600 : 400 }}>{r.position <= 3 ? ['🥇','🥈','🥉'][r.position - 1] : r.position}</td>
                        <td style={{ padding: '10px 14px', fontSize: 13, fontWeight: 500 }}>
                          <Link href={`/drivers/${r.driverNumber}`} style={{ textDecoration: 'none', color: 'inherit' }}>{r.driverName}</Link>
                        </td>
                        <td style={{ padding: '10px 14px' }}><TeamBadge teamName={r.teamName} colour={r.teamColour} size="sm" /></td>
                        <td style={{ padding: '10px 14px', fontSize: 13, color: 'var(--text-muted)' }}>P{r.gridPosition}</td>
                        <td style={{ padding: '10px 14px', fontSize: 12, fontWeight: 500, color: gain > 0 ? '#229971' : gain < 0 ? 'var(--red)' : 'var(--text-muted)' }}>
                          {gain > 0 ? `▲${gain}` : gain < 0 ? `▼${Math.abs(gain)}` : '—'}
                        </td>
                        <td style={{ padding: '10px 14px', textAlign: 'right', fontSize: 13, color: 'var(--text-muted)', fontVariantNumeric: 'tabular-nums' }}>{r.timeOrGap}</td>
                        <td style={{ padding: '10px 14px', textAlign: 'right', fontSize: 13, fontWeight: 500 }}>{r.points > 0 ? r.points : '–'}</td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </div>
  )
}

function ConsistencyBar({ value }: { value: number }) {
  const pct = Math.round(value * 100)
  const color = pct >= 90 ? '#229971' : pct >= 75 ? '#FF8000' : 'var(--red)'
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8, justifyContent: 'flex-end' }}>
      <div style={{ width: 60, height: 4, background: 'var(--border)', borderRadius: 2, overflow: 'hidden' }}>
        <div style={{ height: '100%', width: `${pct}%`, background: color, borderRadius: 2 }} />
      </div>
      <span style={{ fontSize: 12, color, fontVariantNumeric: 'tabular-nums', minWidth: 32, textAlign: 'right' }}>{pct}%</span>
    </div>
  )
}

'use client'

import { useState } from 'react'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import { getTeamColor, countryFlagEmoji } from '@/lib/utils'

interface Round {
  round: number
  grandPrix: string
  countryCode: string
  drivers: Record<number, { name: string; acronym: string; team: string; points: number }>
  teams: Record<string, { points: number }>
}

interface SeasonChartClientProps {
  rounds: Round[]
  top6Drivers: number[]
  favDriverNums: number[]
  seasonYear: number
}

export default function SeasonChartClient({ rounds, top6Drivers, favDriverNums, seasonYear }: SeasonChartClientProps) {
  const [view, setView] = useState<'drivers' | 'teams'>('drivers')
  const [highlightedDrivers, setHighlightedDrivers] = useState<number[]>(
    favDriverNums.length > 0 ? favDriverNums.slice(0, 6) : top6Drivers
  )

  // Get all drivers that appear in the data
  const allDrivers = new Map<number, { name: string; acronym: string; team: string }>()
  const allTeams = new Set<string>()

  for (const round of rounds) {
    for (const [num, d] of Object.entries(round.drivers)) {
      allDrivers.set(parseInt(num), { name: d.name, acronym: d.acronym, team: d.team })
    }
    for (const team of Object.keys(round.teams)) {
      allTeams.add(team)
    }
  }

  // Build chart data — one row per round
  const driverChartData = rounds.map((r) => {
    const row: Record<string, any> = { round: r.round, gp: r.grandPrix, flag: r.countryCode }
    for (const driverNum of highlightedDrivers) {
      const d = r.drivers[driverNum]
      const acronym = allDrivers.get(driverNum)?.acronym ?? `D${driverNum}`
      row[acronym] = d?.points ?? null
    }
    return row
  })

  const teamChartData = rounds.map((r) => {
    const row: Record<string, any> = { round: r.round, gp: r.grandPrix }
    for (const team of allTeams) {
      row[team] = r.teams[team]?.points ?? null
    }
    return row
  })

  function toggleDriver(num: number) {
    setHighlightedDrivers((prev) =>
      prev.includes(num)
        ? prev.filter((d) => d !== num)
        : prev.length < 8
        ? [...prev, num]
        : prev
    )
  }

  // Get final standings for the current round
  const lastRound = rounds[rounds.length - 1]
  const driverStandings = lastRound
    ? Object.entries(lastRound.drivers)
        .sort((a, b) => b[1].points - a[1].points)
        .slice(0, 15)
    : []
  const teamStandings = lastRound
    ? Object.entries(lastRound.teams)
        .sort((a, b) => b[1].points - a[1].points)
    : []

  return (
    <div>
      {/* View toggle */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 24 }}>
        {(['drivers', 'teams'] as const).map((v) => (
          <button key={v} onClick={() => setView(v)} style={{ padding: '8px 20px', fontSize: 13, fontWeight: 500, borderRadius: 'var(--radius-sm)', border: `1px solid ${view === v ? 'var(--red)' : 'var(--border)'}`, background: view === v ? 'var(--red-muted)' : 'var(--bg-card)', color: view === v ? 'var(--red)' : 'var(--text-secondary)', cursor: 'pointer' }}>
            {v === 'drivers' ? "Drivers' Championship" : "Constructors'"}
          </button>
        ))}
      </div>

      {view === 'drivers' && (
        <>
          {/* Driver toggle buttons */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 20 }}>
            {driverStandings.map(([num, d]) => {
              const driverNum = parseInt(num)
              const active = highlightedDrivers.includes(driverNum)
              const color = getTeamColor(d.team)
              return (
                <button key={num} onClick={() => toggleDriver(driverNum)} style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '5px 12px', fontSize: 12, fontWeight: 500, borderRadius: 4, border: `2px solid ${active ? color : 'var(--border)'}`, background: active ? `${color}18` : 'var(--bg-card)', color: active ? color : 'var(--text-muted)', cursor: 'pointer', transition: 'all 0.12s' }}>
                  <span style={{ width: 8, height: 8, borderRadius: '50%', background: active ? color : 'var(--border)', flexShrink: 0 }} />
                  {d.acronym}
                </button>
              )
            })}
            <span style={{ fontSize: 11, color: 'var(--text-muted)', alignSelf: 'center', paddingLeft: 4 }}>
              (max 8 drivers)
            </span>
          </div>

          {/* Drivers chart */}
          <div className="card" style={{ padding: '20px 20px 16px' }}>
            <h2 style={{ fontSize: 15, fontWeight: 500, marginBottom: 16 }}>Points progression — Drivers</h2>
            <ResponsiveContainer width="100%" height={340}>
              <LineChart data={driverChartData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                <XAxis
                  dataKey="round"
                  tick={{ fontSize: 11, fill: 'var(--text-muted)' }}
                  tickLine={false}
                  axisLine={{ stroke: 'var(--border)' }}
                  tickFormatter={(v) => `R${v}`}
                />
                <YAxis
                  tick={{ fontSize: 11, fill: 'var(--text-muted)' }}
                  tickLine={false}
                  axisLine={false}
                  width={40}
                />
                <Tooltip
                  contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 6, fontSize: 12 }}
                  labelFormatter={(v, payload) => {
                    const gp = payload?.[0]?.payload?.gp ?? `Round ${v}`
                    return `${gp}`
                  }}
                />
                <Legend wrapperStyle={{ fontSize: 12, paddingTop: 12 }} iconType="circle" iconSize={8} />
                {highlightedDrivers.map((driverNum) => {
                  const d = allDrivers.get(driverNum)
                  if (!d) return null
                  const color = getTeamColor(d.team)
                  return (
                    <Line key={driverNum} type="monotone" dataKey={d.acronym} stroke={color} strokeWidth={2} dot={false} activeDot={{ r: 4 }} connectNulls />
                  )
                })}
              </LineChart>
            </ResponsiveContainer>
          </div>
        </>
      )}

      {view === 'teams' && (
        <div className="card" style={{ padding: '20px 20px 16px' }}>
          <h2 style={{ fontSize: 15, fontWeight: 500, marginBottom: 16 }}>Points progression — Constructors</h2>
          <ResponsiveContainer width="100%" height={340}>
            <LineChart data={teamChartData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
              <XAxis dataKey="round" tick={{ fontSize: 11, fill: 'var(--text-muted)' }} tickLine={false} axisLine={{ stroke: 'var(--border)' }} tickFormatter={(v) => `R${v}`} />
              <YAxis tick={{ fontSize: 11, fill: 'var(--text-muted)' }} tickLine={false} axisLine={false} width={50} />
              <Tooltip contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 6, fontSize: 12 }} />
              <Legend wrapperStyle={{ fontSize: 12, paddingTop: 12 }} iconType="circle" iconSize={8} />
              {Array.from(allTeams).map((team) => (
                <Line key={team} type="monotone" dataKey={team} stroke={getTeamColor(team)} strokeWidth={2} dot={false} activeDot={{ r: 4 }} connectNulls />
              ))}
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Current standings table */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginTop: 16 }}>
        <div className="card" style={{ overflow: 'hidden' }}>
          <div style={{ padding: '14px 18px', borderBottom: '1px solid var(--border)', fontSize: 13, fontWeight: 500 }}>Current driver standings</div>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <tbody>
              {driverStandings.slice(0, 10).map(([num, d], idx) => (
                <tr key={num} style={{ borderBottom: '1px solid var(--border)' }}>
                  <td style={{ padding: '9px 14px', fontSize: 13, color: 'var(--text-muted)', width: 32 }}>{idx + 1}</td>
                  <td style={{ padding: '9px 14px', fontSize: 13, fontWeight: 500 }}>{d.acronym}</td>
                  <td style={{ padding: '9px 14px', fontSize: 12, color: 'var(--text-secondary)' }}>
                    <span style={{ display: 'inline-block', width: 3, height: 12, borderRadius: 1, background: getTeamColor(d.team), marginRight: 6, verticalAlign: 'middle' }} />
                    {d.team}
                  </td>
                  <td style={{ padding: '9px 14px', textAlign: 'right', fontSize: 13, fontWeight: 600 }}>{d.points}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="card" style={{ overflow: 'hidden' }}>
          <div style={{ padding: '14px 18px', borderBottom: '1px solid var(--border)', fontSize: 13, fontWeight: 500 }}>Current constructor standings</div>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <tbody>
              {teamStandings.slice(0, 10).map(([team, t], idx) => (
                <tr key={team} style={{ borderBottom: '1px solid var(--border)' }}>
                  <td style={{ padding: '9px 14px', fontSize: 13, color: 'var(--text-muted)', width: 32 }}>{idx + 1}</td>
                  <td style={{ padding: '9px 14px', fontSize: 13, fontWeight: 500 }}>
                    <span style={{ display: 'inline-block', width: 3, height: 14, borderRadius: 1, background: getTeamColor(team), marginRight: 8, verticalAlign: 'middle' }} />
                    {team}
                  </td>
                  <td style={{ padding: '9px 14px', textAlign: 'right', fontSize: 13, fontWeight: 600 }}>{t.points}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

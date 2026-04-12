'use client'

import { useRouter } from 'next/navigation'
import { getTeamColor } from '@/lib/utils'
import { TeamBadge } from '@/components/ui/badges'

interface CompareClientProps {
  drivers: any[]
  driverA: any | null
  driverB: any | null
  seasonStats: Record<number, any> | null
  currentA: string
  currentB: string
  season: string
}

export default function CompareClient({
  drivers,
  driverA,
  driverB,
  seasonStats,
  currentA,
  currentB,
  season,
}: CompareClientProps) {
  const router = useRouter()

  function onSelect(slot: 'a' | 'b', value: string) {
    const params = new URLSearchParams()
    if (slot === 'a') {
      params.set('a', value)
      if (currentB) params.set('b', currentB)
    } else {
      if (currentA) params.set('a', currentA)
      params.set('b', value)
    }
    params.set('season', season)
    router.push(`/compare?${params.toString()}`)
  }

  const statRows = [
    { label: 'Points', key: 'points', higher: true },
    { label: 'Wins', key: 'wins', higher: true },
    { label: 'Podiums', key: 'podiums', higher: true },
    { label: 'Best finish', key: 'bestFinish', higher: false, format: (v: number) => `P${v}` },
    { label: 'Avg finish', key: 'avgFinish', higher: false, format: (v: number) => `P${v.toFixed(1)}` },
    { label: 'Races scored', key: 'races', higher: true },
  ]

  const aNum = driverA?.driver_number
  const bNum = driverB?.driver_number
  const aStats = aNum && seasonStats ? seasonStats[aNum] : null
  const bStats = bNum && seasonStats ? seasonStats[bNum] : null

  return (
    <div>
      {/* Driver selector */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr auto 1fr', gap: 12, alignItems: 'center', marginBottom: 24 }}>
        <DriverSelect
          drivers={drivers}
          value={currentA}
          onChange={(v) => onSelect('a', v)}
          label="Driver A"
          selected={driverA}
        />
        <div style={{ fontSize: 20, color: 'var(--text-muted)', fontWeight: 300, textAlign: 'center', padding: '0 8px' }}>vs</div>
        <DriverSelect
          drivers={drivers}
          value={currentB}
          onChange={(v) => onSelect('b', v)}
          label="Driver B"
          selected={driverB}
        />
      </div>

      {!driverA || !driverB ? (
        <div className="card" style={{ padding: 40, textAlign: 'center', color: 'var(--text-muted)' }}>
          Select two drivers above to compare their 2025 season statistics.
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* Driver header cards */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            {[
              { driver: driverA, stats: aStats },
              { driver: driverB, stats: bStats },
            ].map(({ driver, stats }) => (
              <div
                key={driver.driver_number}
                className="card"
                style={{ padding: '20px', borderTop: `3px solid ${getTeamColor(driver.team_name)}` }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
                  <div style={{ width: 48, height: 48, borderRadius: '50%', background: getTeamColor(driver.team_name), display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, fontWeight: 700, color: '#fff' }}>
                    {driver.name_acronym}
                  </div>
                  <div>
                    <div style={{ fontSize: 16, fontWeight: 500 }}>{driver.full_name}</div>
                    <TeamBadge teamName={driver.team_name} size="sm" />
                  </div>
                </div>
                {stats && (
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8 }}>
                    {[
                      { label: 'Points', value: stats.points },
                      { label: 'Wins', value: stats.wins },
                      { label: 'Podiums', value: stats.podiums },
                    ].map((s) => (
                      <div key={s.label} style={{ background: 'var(--bg-subtle)', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', padding: '8px 10px', textAlign: 'center' }}>
                        <div style={{ fontSize: 10, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 0.8 }}>{s.label}</div>
                        <div style={{ fontSize: 20, fontWeight: 500, marginTop: 2 }}>{s.value}</div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Head-to-head stats table */}
          {aStats && bStats && (
            <div className="card" style={{ overflow: 'hidden' }}>
              <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)' }}>
                <h2 style={{ fontSize: 15, fontWeight: 500 }}>Head-to-head · 2025 season</h2>
              </div>
              <div>
                {statRows.map((row) => {
                  const aVal = aStats[row.key]
                  const bVal = bStats[row.key]
                  const aWins = row.higher ? aVal > bVal : aVal < bVal
                  const bWins = row.higher ? bVal > aVal : bVal < aVal
                  const tied = aVal === bVal
                  const maxVal = row.higher ? Math.max(aVal, bVal) : Math.min(aVal, bVal)

                  return (
                    <div key={row.label} style={{ padding: '14px 20px', borderBottom: '1px solid var(--border)', display: 'grid', gridTemplateColumns: '1fr 120px 1fr', gap: 12, alignItems: 'center' }}>
                      <div style={{ textAlign: 'right' }}>
                        <span style={{ fontSize: 15, fontWeight: aWins ? 600 : 400, color: aWins ? getTeamColor(driverA.team_name) : 'var(--text-secondary)' }}>
                          {row.format ? row.format(aVal) : aVal}
                        </span>
                      </div>
                      <div style={{ textAlign: 'center', fontSize: 11, fontWeight: 600, letterSpacing: 1, textTransform: 'uppercase', color: 'var(--text-muted)' }}>
                        {row.label}
                      </div>
                      <div style={{ textAlign: 'left' }}>
                        <span style={{ fontSize: 15, fontWeight: bWins ? 600 : 400, color: bWins ? getTeamColor(driverB.team_name) : 'var(--text-secondary)' }}>
                          {row.format ? row.format(bVal) : bVal}
                        </span>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          )}

          {/* No data note */}
          {(!aStats || aStats.races === 0) && (
            <div className="card" style={{ padding: 20, textAlign: 'center', color: 'var(--text-muted)', fontSize: 14 }}>
              Comparison data builds as race reports are generated after each Grand Prix.
            </div>
          )}
        </div>
      )}
    </div>
  )
}

function DriverSelect({ drivers, value, onChange, label, selected }: {
  drivers: any[]
  value: string
  onChange: (v: string) => void
  label: string
  selected: any | null
}) {
  return (
    <div>
      <label style={{ fontSize: 12, fontWeight: 500, color: 'var(--text-muted)', display: 'block', marginBottom: 6, textTransform: 'uppercase', letterSpacing: 0.8 }}>
        {label}
      </label>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        style={{ width: '100%', padding: '10px 14px', fontSize: 14, background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', color: 'var(--text-primary)', cursor: 'pointer', appearance: 'auto' }}
      >
        <option value="">Select a driver…</option>
        {drivers.map((d: any) => (
          <option key={d.driver_number} value={d.driver_number}>
            {d.full_name} — {d.team_name}
          </option>
        ))}
      </select>
    </div>
  )
}

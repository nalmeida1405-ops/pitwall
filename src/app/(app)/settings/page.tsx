'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { getTeamColor } from '@/lib/utils'
import { useTheme } from 'next-themes'

const DRIVERS_2025 = [
  { number: 1, name: 'Max Verstappen', acronym: 'VER', team: 'Red Bull Racing' },
  { number: 4, name: 'Lando Norris', acronym: 'NOR', team: 'McLaren' },
  { number: 16, name: 'Charles Leclerc', acronym: 'LEC', team: 'Ferrari' },
  { number: 63, name: 'George Russell', acronym: 'RUS', team: 'Mercedes' },
  { number: 44, name: 'Lewis Hamilton', acronym: 'HAM', team: 'Ferrari' },
  { number: 81, name: 'Oscar Piastri', acronym: 'PIA', team: 'McLaren' },
  { number: 55, name: 'Carlos Sainz', acronym: 'SAI', team: 'Williams' },
  { number: 14, name: 'Fernando Alonso', acronym: 'ALO', team: 'Aston Martin' },
  { number: 22, name: 'Yuki Tsunoda', acronym: 'TSU', team: 'Red Bull Racing' },
  { number: 18, name: 'Lance Stroll', acronym: 'STR', team: 'Aston Martin' },
  { number: 31, name: 'Esteban Ocon', acronym: 'OCO', team: 'Haas F1 Team' },
  { number: 10, name: 'Pierre Gasly', acronym: 'GAS', team: 'Alpine' },
  { number: 23, name: 'Alexander Albon', acronym: 'ALB', team: 'Williams' },
  { number: 87, name: 'Oliver Bearman', acronym: 'BEA', team: 'Haas F1 Team' },
  { number: 30, name: 'Liam Lawson', acronym: 'LAW', team: 'RB' },
  { number: 6, name: 'Isack Hadjar', acronym: 'HAD', team: 'RB' },
  { number: 5, name: 'Gabriel Bortoleto', acronym: 'BOR', team: 'Kick Sauber' },
  { number: 12, name: 'Kimi Antonelli', acronym: 'ANT', team: 'Mercedes' },
  { number: 7, name: 'Jack Doohan', acronym: 'DOO', team: 'Alpine' },
  { number: 50, name: 'Nico Hülkenberg', acronym: 'HUL', team: 'Kick Sauber' },
]
const TEAMS_2025 = ['McLaren','Ferrari','Red Bull Racing','Mercedes','Aston Martin','Alpine','Haas F1 Team','RB','Williams','Kick Sauber']

export default function SettingsPage() {
  const supabase = createClient()
  const { theme, setTheme } = useTheme()
  const [favDrivers, setFavDrivers] = useState<number[]>([])
  const [favTeams, setFavTeams] = useState<string[]>([])
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [displayName, setDisplayName] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return
      const [{ data: profile }, { data: drivers }, { data: teams }] = await Promise.all([
        supabase.from('profiles').select('display_name').eq('id', user.id).single(),
        supabase.from('user_favorite_drivers').select('driver_number').eq('user_id', user.id),
        supabase.from('user_favorite_teams').select('team_name').eq('user_id', user.id),
      ])
      setDisplayName(profile?.display_name ?? '')
      setFavDrivers(drivers?.map((d: any) => d.driver_number) ?? [])
      setFavTeams(teams?.map((t: any) => t.team_name) ?? [])
      setLoading(false)
    }
    load()
  }, [])

  async function saveFavourites() {
    setSaving(true)
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    // Update display name
    await supabase.from('profiles').update({ display_name: displayName }).eq('id', user.id)

    // Sync favourite drivers
    await supabase.from('user_favorite_drivers').delete().eq('user_id', user.id)
    if (favDrivers.length > 0) {
      await supabase.from('user_favorite_drivers').insert(favDrivers.map((dn) => ({ user_id: user.id, driver_number: dn })))
    }
    // Sync favourite teams
    await supabase.from('user_favorite_teams').delete().eq('user_id', user.id)
    if (favTeams.length > 0) {
      await supabase.from('user_favorite_teams').insert(favTeams.map((tn) => ({ user_id: user.id, team_name: tn })))
    }

    setSaving(false)
    setSaved(true)
    setTimeout(() => setSaved(false), 2500)
  }

  function toggleDriver(n: number) {
    setFavDrivers((p) => p.includes(n) ? p.filter((d) => d !== n) : [...p, n])
  }
  function toggleTeam(n: string) {
    setFavTeams((p) => p.includes(n) ? p.filter((t) => t !== n) : [...p, n])
  }

  if (loading) return <div style={{ color: 'var(--text-muted)', padding: 40 }}>Loading…</div>

  return (
    <div style={{ maxWidth: 640 }}>
      <h1 style={{ fontSize: 24, fontWeight: 500, marginBottom: 28 }}>Settings</h1>

      {/* Profile */}
      <section style={{ marginBottom: 36 }}>
        <h2 style={{ fontSize: 16, fontWeight: 500, marginBottom: 16, paddingBottom: 10, borderBottom: '1px solid var(--border)' }}>Profile</h2>
        <div>
          <label style={{ fontSize: 13, fontWeight: 500, display: 'block', marginBottom: 6 }}>Display name</label>
          <input
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            style={{ width: '100%', maxWidth: 320, padding: '9px 14px', fontSize: 14, background: 'var(--bg-subtle)', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', color: 'var(--text-primary)', outline: 'none' }}
          />
        </div>
      </section>

      {/* Theme */}
      <section style={{ marginBottom: 36 }}>
        <h2 style={{ fontSize: 16, fontWeight: 500, marginBottom: 16, paddingBottom: 10, borderBottom: '1px solid var(--border)' }}>Appearance</h2>
        <div style={{ display: 'flex', gap: 10 }}>
          {(['light', 'dark', 'system'] as const).map((t) => (
            <button key={t} onClick={() => setTheme(t)} style={{ padding: '8px 18px', fontSize: 13, fontWeight: 500, borderRadius: 'var(--radius-sm)', border: `1px solid ${theme === t ? 'var(--red)' : 'var(--border)'}`, background: theme === t ? 'var(--red-muted)' : 'var(--bg-card)', color: theme === t ? 'var(--red)' : 'var(--text-secondary)', cursor: 'pointer' }}>
              {t.charAt(0).toUpperCase() + t.slice(1)}
            </button>
          ))}
        </div>
      </section>

      {/* Favourite drivers */}
      <section style={{ marginBottom: 36 }}>
        <h2 style={{ fontSize: 16, fontWeight: 500, marginBottom: 16, paddingBottom: 10, borderBottom: '1px solid var(--border)' }}>Favourite Drivers</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(130px, 1fr))', gap: 8 }}>
          {DRIVERS_2025.map((d) => {
            const sel = favDrivers.includes(d.number)
            const color = getTeamColor(d.team)
            return (
              <button key={d.number} onClick={() => toggleDriver(d.number)} style={{ background: sel ? `${color}18` : 'var(--bg-card)', border: `2px solid ${sel ? color : 'var(--border)'}`, borderRadius: 'var(--radius-sm)', padding: '10px', cursor: 'pointer', textAlign: 'left', transition: 'all 0.12s' }}>
                <div style={{ width: 28, height: 28, borderRadius: '50%', background: color, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 10, fontWeight: 700, color: '#fff', marginBottom: 6 }}>{d.acronym}</div>
                <div style={{ fontSize: 12, fontWeight: 500, lineHeight: 1.3, color: 'var(--text-primary)' }}>{d.name.split(' ').pop()}</div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>#{d.number}</div>
              </button>
            )
          })}
        </div>
      </section>

      {/* Favourite teams */}
      <section style={{ marginBottom: 36 }}>
        <h2 style={{ fontSize: 16, fontWeight: 500, marginBottom: 16, paddingBottom: 10, borderBottom: '1px solid var(--border)' }}>Favourite Teams</h2>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {TEAMS_2025.map((t) => {
            const sel = favTeams.includes(t)
            const color = getTeamColor(t)
            return (
              <button key={t} onClick={() => toggleTeam(t)} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 14px', background: sel ? `${color}18` : 'var(--bg-card)', border: `2px solid ${sel ? color : 'var(--border)'}`, borderRadius: 'var(--radius-sm)', cursor: 'pointer', fontSize: 13, fontWeight: 500, color: 'var(--text-primary)', transition: 'all 0.12s' }}>
                <div style={{ width: 3, height: 14, borderRadius: 1, background: color }} />
                {t}
              </button>
            )
          })}
        </div>
      </section>

      <button onClick={saveFavourites} disabled={saving} style={{ background: saving ? 'var(--text-muted)' : 'var(--red)', color: '#fff', fontSize: 14, fontWeight: 500, padding: '11px 28px', borderRadius: 'var(--radius-sm)', border: 'none', cursor: saving ? 'not-allowed' : 'pointer' }}>
        {saved ? '✓ Saved!' : saving ? 'Saving…' : 'Save changes'}
      </button>
    </div>
  )
}

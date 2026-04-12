'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { getTeamColor } from '@/lib/utils'

const DRIVERS_2025 = [
  { number: 1,  name: 'Max Verstappen',    acronym: 'VER', team: 'Red Bull Racing' },
  { number: 4,  name: 'Lando Norris',      acronym: 'NOR', team: 'McLaren' },
  { number: 16, name: 'Charles Leclerc',   acronym: 'LEC', team: 'Ferrari' },
  { number: 63, name: 'George Russell',    acronym: 'RUS', team: 'Mercedes' },
  { number: 44, name: 'Lewis Hamilton',    acronym: 'HAM', team: 'Ferrari' },
  { number: 81, name: 'Oscar Piastri',     acronym: 'PIA', team: 'McLaren' },
  { number: 55, name: 'Carlos Sainz',      acronym: 'SAI', team: 'Williams' },
  { number: 14, name: 'Fernando Alonso',   acronym: 'ALO', team: 'Aston Martin' },
  { number: 22, name: 'Yuki Tsunoda',      acronym: 'TSU', team: 'Red Bull Racing' },
  { number: 18, name: 'Lance Stroll',      acronym: 'STR', team: 'Aston Martin' },
  { number: 31, name: 'Esteban Ocon',      acronym: 'OCO', team: 'Haas F1 Team' },
  { number: 10, name: 'Pierre Gasly',      acronym: 'GAS', team: 'Alpine' },
  { number: 23, name: 'Alexander Albon',   acronym: 'ALB', team: 'Williams' },
  { number: 87, name: 'Oliver Bearman',    acronym: 'BEA', team: 'Haas F1 Team' },
  { number: 30, name: 'Liam Lawson',       acronym: 'LAW', team: 'RB' },
  { number: 6,  name: 'Isack Hadjar',      acronym: 'HAD', team: 'RB' },
  { number: 5,  name: 'Gabriel Bortoleto', acronym: 'BOR', team: 'Kick Sauber' },
  { number: 12, name: 'Kimi Antonelli',    acronym: 'ANT', team: 'Mercedes' },
  { number: 7,  name: 'Jack Doohan',       acronym: 'DOO', team: 'Alpine' },
  { number: 50, name: 'Nico Hülkenberg',   acronym: 'HUL', team: 'Kick Sauber' },
]

const TEAMS_2025 = [
  'McLaren', 'Ferrari', 'Red Bull Racing', 'Mercedes', 'Aston Martin',
  'Alpine', 'Haas F1 Team', 'RB', 'Williams', 'Kick Sauber',
]

type Step = 'drivers' | 'teams' | 'done'

export default function OnboardingPage() {
  const router = useRouter()
  const supabase = createClient()
  const [step, setStep] = useState<Step>('drivers')
  const [selectedDrivers, setSelectedDrivers] = useState<number[]>([])
  const [selectedTeams, setSelectedTeams] = useState<string[]>([])
  const [saving, setSaving] = useState(false)

  function toggleDriver(num: number) {
    setSelectedDrivers((prev) =>
      prev.includes(num) ? prev.filter((d) => d !== num) : [...prev, num]
    )
  }

  function toggleTeam(name: string) {
    setSelectedTeams((prev) =>
      prev.includes(name) ? prev.filter((t) => t !== name) : [...prev, name]
    )
  }

  async function handleFinish() {
    setSaving(true)
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    // Save favourite drivers
    if (selectedDrivers.length > 0) {
      await supabase.from('user_favorite_drivers').insert(
        selectedDrivers.map((dn) => ({ user_id: user.id, driver_number: dn }))
      )
    }

    // Save favourite teams
    if (selectedTeams.length > 0) {
      await supabase.from('user_favorite_teams').insert(
        selectedTeams.map((tn) => ({ user_id: user.id, team_name: tn }))
      )
    }

    // Mark onboarding complete
    await supabase
      .from('profiles')
      .update({ onboarding_completed: true })
      .eq('id', user.id)

    router.push('/dashboard')
    router.refresh()
  }

  const totalSteps = 2
  const currentStep = step === 'drivers' ? 1 : 2

  return (
    <div
      style={{
        minHeight: '100vh',
        background: 'var(--bg-page)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'flex-start',
        padding: '40px 24px 80px',
      }}
    >
      {/* Logo */}
      <div style={{ marginBottom: 40 }}>
        <span className="font-display" style={{ fontSize: 26, color: 'var(--red)', letterSpacing: 2 }}>
          PITWALL
        </span>
      </div>

      <div style={{ width: '100%', maxWidth: 680 }}>
        {/* Progress */}
        <div style={{ display: 'flex', gap: 6, marginBottom: 36 }}>
          {[1, 2].map((s) => (
            <div
              key={s}
              style={{
                flex: 1,
                height: 3,
                borderRadius: 2,
                background: s <= currentStep ? 'var(--red)' : 'var(--border)',
                transition: 'background 0.3s',
              }}
            />
          ))}
        </div>

        {step === 'drivers' && (
          <div className="animate-in">
            <h1 style={{ fontSize: 26, fontWeight: 500, marginBottom: 6 }}>
              Who do you follow?
            </h1>
            <p style={{ fontSize: 15, color: 'var(--text-muted)', marginBottom: 28 }}>
              Pick your favourite drivers. We&apos;ll highlight them in standings and reports.
            </p>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))',
                gap: 10,
                marginBottom: 32,
              }}
            >
              {DRIVERS_2025.map((d) => {
                const selected = selectedDrivers.includes(d.number)
                const color = getTeamColor(d.team)
                return (
                  <button
                    key={d.number}
                    onClick={() => toggleDriver(d.number)}
                    style={{
                      background: selected ? `${color}18` : 'var(--bg-card)',
                      border: `2px solid ${selected ? color : 'var(--border)'}`,
                      borderRadius: 'var(--radius-md)',
                      padding: '14px 12px',
                      cursor: 'pointer',
                      textAlign: 'left',
                      transition: 'all 0.15s',
                    }}
                  >
                    <div
                      style={{
                        width: 36,
                        height: 36,
                        borderRadius: '50%',
                        background: color,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: 11,
                        fontWeight: 700,
                        color: '#fff',
                        marginBottom: 8,
                      }}
                    >
                      {d.acronym}
                    </div>
                    <div style={{ fontSize: 13, fontWeight: 500, lineHeight: 1.3, color: 'var(--text-primary)' }}>
                      {d.name.split(' ').map((n, i) => (
                        <span key={i} style={{ display: 'block' }}>{n}</span>
                      ))}
                    </div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 3 }}>
                      #{d.number}
                    </div>
                  </button>
                )
              })}
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>
                {selectedDrivers.length} selected
              </span>
              <button
                onClick={() => setStep('teams')}
                style={{
                  background: 'var(--red)',
                  color: '#fff',
                  fontSize: 14,
                  fontWeight: 500,
                  padding: '11px 28px',
                  borderRadius: 'var(--radius-sm)',
                  border: 'none',
                  cursor: 'pointer',
                }}
              >
                Next: Choose teams →
              </button>
            </div>
          </div>
        )}

        {step === 'teams' && (
          <div className="animate-in">
            <h1 style={{ fontSize: 26, fontWeight: 500, marginBottom: 6 }}>
              Any favourite teams?
            </h1>
            <p style={{ fontSize: 15, color: 'var(--text-muted)', marginBottom: 28 }}>
              Optional — follow teams to highlight them in standings.
            </p>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))',
                gap: 10,
                marginBottom: 32,
              }}
            >
              {TEAMS_2025.map((team) => {
                const selected = selectedTeams.includes(team)
                const color = getTeamColor(team)
                return (
                  <button
                    key={team}
                    onClick={() => toggleTeam(team)}
                    style={{
                      background: selected ? `${color}18` : 'var(--bg-card)',
                      border: `2px solid ${selected ? color : 'var(--border)'}`,
                      borderRadius: 'var(--radius-md)',
                      padding: '16px 16px',
                      cursor: 'pointer',
                      textAlign: 'left',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 12,
                      transition: 'all 0.15s',
                    }}
                  >
                    <div
                      style={{
                        width: 4,
                        height: 36,
                        borderRadius: 2,
                        background: color,
                        flexShrink: 0,
                      }}
                    />
                    <span style={{ fontSize: 14, fontWeight: 500, color: 'var(--text-primary)' }}>
                      {team}
                    </span>
                  </button>
                )
              })}
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <button
                onClick={() => setStep('drivers')}
                style={{
                  background: 'transparent',
                  color: 'var(--text-muted)',
                  fontSize: 14,
                  padding: '11px 0',
                  border: 'none',
                  cursor: 'pointer',
                }}
              >
                ← Back
              </button>
              <button
                onClick={handleFinish}
                disabled={saving}
                style={{
                  background: saving ? 'var(--text-muted)' : 'var(--red)',
                  color: '#fff',
                  fontSize: 14,
                  fontWeight: 500,
                  padding: '11px 28px',
                  borderRadius: 'var(--radius-sm)',
                  border: 'none',
                  cursor: saving ? 'not-allowed' : 'pointer',
                }}
              >
                {saving ? 'Saving…' : 'Go to dashboard →'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

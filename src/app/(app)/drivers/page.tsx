import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import { getTeamColor } from '@/lib/utils'

export const metadata = { title: 'Drivers' }

export default async function DriversPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const [{ data: drivers }, { data: favDrivers }] = await Promise.all([
    supabase.from('drivers').select('*').order('full_name'),
    supabase.from('user_favorite_drivers').select('driver_number').eq('user_id', user!.id),
  ])

  const favSet = new Set(favDrivers?.map((f: any) => f.driver_number) ?? [])

  return (
    <div>
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontSize: 24, fontWeight: 500, marginBottom: 4 }}>Drivers</h1>
        <p style={{ fontSize: 14, color: 'var(--text-muted)' }}>2025 F1 Season · All drivers</p>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 12 }}>
        {drivers?.map((d: any) => {
          const isFav = favSet.has(d.driver_number)
          const color = getTeamColor(d.team_name)
          return (
            <Link
              key={d.driver_number}
              href={`/drivers/${d.driver_number}`}
              className="card card-interactive"
              style={{ padding: '18px 16px', textDecoration: 'none', color: 'inherit', borderTop: `3px solid ${color}`, display: 'flex', flexDirection: 'column', gap: 8 }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div style={{ width: 44, height: 44, borderRadius: '50%', background: color, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 700, color: '#fff' }}>
                  {d.name_acronym}
                </div>
                {isFav && <span style={{ fontSize: 14, color: 'var(--red)' }}>★</span>}
              </div>
              <div>
                <div style={{ fontSize: 14, fontWeight: 500, lineHeight: 1.3 }}>{d.full_name}</div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>{d.team_name}</div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>#{d.driver_number}</div>
              </div>
            </Link>
          )
        })}
        {!drivers?.length && (
          <div style={{ gridColumn: '1/-1', padding: 40, textAlign: 'center', color: 'var(--text-muted)' }}>
            Driver data loads after the first sync. Check back shortly.
          </div>
        )}
      </div>
    </div>
  )
}

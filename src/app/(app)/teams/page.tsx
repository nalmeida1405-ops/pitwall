import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import { getTeamColor } from '@/lib/utils'

export const metadata = { title: 'Teams' }

export default async function TeamsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const [{ data: teams }, { data: favTeams }] = await Promise.all([
    supabase.from('teams').select('*').order('team_name'),
    supabase.from('user_favorite_teams').select('team_name').eq('user_id', user!.id),
  ])

  const favSet = new Set(favTeams?.map((f: any) => f.team_name) ?? [])

  return (
    <div>
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontSize: 24, fontWeight: 500, marginBottom: 4 }}>Teams</h1>
        <p style={{ fontSize: 14, color: 'var(--text-muted)' }}>2025 F1 Season · All constructors</p>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 12 }}>
        {teams?.map((t: any) => {
          const isFav = favSet.has(t.team_name)
          const color = t.team_colour || getTeamColor(t.team_name)
          return (
            <Link
              key={t.team_name}
              href={`/teams/${t.slug}`}
              className="card card-interactive"
              style={{ padding: '20px', textDecoration: 'none', color: 'inherit', display: 'flex', alignItems: 'center', gap: 14 }}
            >
              <div style={{ width: 5, height: 48, borderRadius: 3, background: color, flexShrink: 0 }} />
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ fontSize: 15, fontWeight: 500 }}>{t.team_name}</div>
                  {isFav && <span style={{ fontSize: 14, color: 'var(--red)' }}>★</span>}
                </div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>2025 Constructor</div>
              </div>
            </Link>
          )
        })}
      </div>
    </div>
  )
}

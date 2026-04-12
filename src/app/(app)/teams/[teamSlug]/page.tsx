import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { getTeamColor, countryFlagEmoji, formatShortDate } from '@/lib/utils'

export async function generateMetadata({ params }: { params: Promise<{ teamSlug: string }> }) {
  const { teamSlug } = await params
  const supabase = await createClient()
  const { data } = await supabase.from('teams').select('team_name').eq('slug', teamSlug).single()
  return { title: data?.team_name ?? 'Team' }
}

export default async function TeamDetailPage({
  params,
}: {
  params: Promise<{ teamSlug: string }>
}) {
  const { teamSlug } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const [{ data: team, error }, { data: favRow }] = await Promise.all([
    supabase.from('teams').select('*').eq('slug', teamSlug).single(),
    supabase
      .from('user_favorite_teams')
      .select('id')
      .eq('user_id', user!.id)
      // We'll match after fetching the team
      .limit(1),
  ])

  if (error || !team) notFound()

  // Re-check favourite with actual team name
  const { data: actualFav } = await supabase
    .from('user_favorite_teams')
    .select('id')
    .eq('user_id', user!.id)
    .eq('team_name', team.team_name)
    .single()

  const isFav = !!actualFav
  const teamColor = team.team_colour || getTeamColor(team.team_name)

  // Get drivers for this team
  const { data: drivers } = await supabase
    .from('drivers')
    .select('driver_number, full_name, name_acronym, country_code')
    .eq('team_name', team.team_name)

  // Get latest reports
  const { data: reports } = await supabase
    .from('race_reports')
    .select('id, headline, share_slug, generated_at, meetings(grand_prix_name, country_code)')
    .eq('status', 'ready')
    .order('generated_at', { ascending: false })
    .limit(5)

  return (
    <div>
      <div style={{ marginBottom: 16 }}>
        <Link href="/teams" style={{ fontSize: 13, color: 'var(--text-muted)', textDecoration: 'none' }}>
          ← All teams
        </Link>
      </div>

      {/* Header */}
      <div
        className="card"
        style={{
          padding: '28px 28px 24px',
          marginBottom: 20,
          borderLeft: `5px solid ${teamColor}`,
          display: 'flex',
          alignItems: 'flex-start',
          justifyContent: 'space-between',
          gap: 20,
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
            <h1 style={{ fontSize: 24, fontWeight: 500 }}>{team.team_name}</h1>
            {isFav && (
              <span
                style={{
                  fontSize: 11,
                  fontWeight: 600,
                  color: 'var(--red)',
                  background: 'var(--red-muted)',
                  padding: '2px 8px',
                  borderRadius: 4,
                  letterSpacing: 0.5,
                }}
              >
                ★ Following
              </span>
            )}
          </div>
          <div style={{ fontSize: 14, color: 'var(--text-muted)' }}>2025 F1 Constructor</div>
        </div>
        <Link
          href="/settings"
          style={{ fontSize: 13, color: 'var(--red)', textDecoration: 'none', fontWeight: 500, flexShrink: 0 }}
        >
          {isFav ? 'Manage favourites →' : '+ Follow team'}
        </Link>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        {/* Drivers */}
        <div className="card" style={{ padding: 20 }}>
          <h2 style={{ fontSize: 15, fontWeight: 500, marginBottom: 14 }}>2025 Drivers</h2>
          {drivers?.length ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {drivers.map((d: any) => (
                <Link
                  key={d.driver_number}
                  href={`/drivers/${d.driver_number}`}
                  style={{ display: 'flex', alignItems: 'center', gap: 12, textDecoration: 'none', color: 'inherit' }}
                >
                  <div
                    style={{
                      width: 40,
                      height: 40,
                      borderRadius: '50%',
                      background: teamColor,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: 12,
                      fontWeight: 700,
                      color: '#fff',
                      flexShrink: 0,
                    }}
                  >
                    {d.name_acronym}
                  </div>
                  <div>
                    <div style={{ fontSize: 14, fontWeight: 500 }}>{d.full_name}</div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                      #{d.driver_number} {d.country_code ? `· ${countryFlagEmoji(d.country_code)}` : ''}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <p style={{ fontSize: 14, color: 'var(--text-muted)' }}>Driver data loads after the first sync.</p>
          )}
        </div>

        {/* Recent reports */}
        <div className="card" style={{ padding: 20 }}>
          <h2 style={{ fontSize: 15, fontWeight: 500, marginBottom: 14 }}>Latest reports</h2>
          {reports?.length ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {reports.slice(0, 4).map((r: any) => (
                <Link
                  key={r.id}
                  href={`/reports/${r.share_slug}`}
                  style={{
                    display: 'block',
                    padding: '10px 12px',
                    background: 'var(--bg-subtle)',
                    border: '1px solid var(--border)',
                    borderRadius: 'var(--radius-sm)',
                    textDecoration: 'none',
                    color: 'inherit',
                  }}
                >
                  <div style={{ fontSize: 11, color: 'var(--red)', fontWeight: 600, marginBottom: 3 }}>
                    {countryFlagEmoji(r.meetings?.country_code ?? '')} {r.meetings?.grand_prix_name}
                  </div>
                  <div style={{ fontSize: 13, fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {r.headline}
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <p style={{ fontSize: 14, color: 'var(--text-muted)' }}>Reports appear after each race.</p>
          )}
        </div>
      </div>
    </div>
  )
}

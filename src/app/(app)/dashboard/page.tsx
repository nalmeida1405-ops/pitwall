import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import { formatShortDate, countryFlagEmoji, getTeamColor } from '@/lib/utils'
import { TeamBadge } from '@/components/ui/badges'

export const metadata = { title: 'Dashboard' }

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const [
    { data: profile },
    { data: latestReports },
    { data: upcomingMeeting },
    { data: completedMeeting },
    { data: favDrivers },
    { data: favTeams },
  ] = await Promise.all([
    supabase.from('profiles').select('display_name, onboarding_completed').eq('id', user!.id).single(),
    supabase.from('race_reports')
      .select('id, headline, share_slug, season_year, report_source, meetings(grand_prix_name, country_code, round_number)')
      .eq('status', 'ready').order('generated_at', { ascending: false }).limit(4),
    supabase.from('meetings')
      .select('meeting_key, grand_prix_name, country_code, country_name, start_date, end_date, slug')
      .gt('start_date', new Date().toISOString())
      .order('start_date', { ascending: true }).limit(1).single(),
    supabase.from('meetings')
      .select('meeting_key, grand_prix_name, country_code, start_date, slug, race_reports(id, share_slug, status)')
      .lt('end_date', new Date().toISOString())
      .order('end_date', { ascending: false }).limit(1).single(),
    supabase.from('user_favorite_drivers').select('driver_number, drivers(full_name, name_acronym, team_name)').eq('user_id', user!.id),
    supabase.from('user_favorite_teams').select('team_name').eq('user_id', user!.id),
  ])

  const name = profile?.display_name?.split(' ')[0] ?? 'Fan'
  const hour = new Date().getHours()
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening'

  return (
    <div>
      {/* Header */}
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontSize: 24, fontWeight: 500, marginBottom: 4 }}>
          {greeting}, {name} 👋
        </h1>
        <p style={{ fontSize: 14, color: 'var(--text-muted)' }}>
          2025 F1 Season · Your personalised dashboard
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 16 }}>
        {/* Next race */}
        {upcomingMeeting && (
          <div className="card" style={{ padding: 20, borderTop: '3px solid var(--red)' }}>
            <div style={{ fontSize: 11, fontWeight: 600, letterSpacing: 1.5, textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: 12 }}>
              Next Race
            </div>
            <div style={{ fontSize: 28, marginBottom: 4 }}>
              {countryFlagEmoji(upcomingMeeting.country_code)}
            </div>
            <div style={{ fontSize: 20, fontWeight: 500, marginBottom: 2 }}>
              {upcomingMeeting.grand_prix_name}
            </div>
            <div style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 16 }}>
              {upcomingMeeting.country_name} · {formatShortDate(upcomingMeeting.start_date)}
            </div>
            <Link href={`/races/${upcomingMeeting.meeting_key}`}
              style={{ fontSize: 13, color: 'var(--red)', textDecoration: 'none', fontWeight: 500 }}>
              View race weekend →
            </Link>
          </div>
        )}

        {/* Last race */}
        {completedMeeting && (
          <div className="card" style={{ padding: 20 }}>
            <div style={{ fontSize: 11, fontWeight: 600, letterSpacing: 1.5, textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: 12 }}>
              Last Race
            </div>
            <div style={{ fontSize: 28, marginBottom: 4 }}>
              {countryFlagEmoji(completedMeeting.country_code)}
            </div>
            <div style={{ fontSize: 20, fontWeight: 500, marginBottom: 2 }}>
              {completedMeeting.grand_prix_name}
            </div>
            <div style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 16 }}>
              {formatShortDate(completedMeeting.start_date)}
            </div>
            {(completedMeeting.race_reports as any)?.[0]?.status === 'ready' ? (
              <Link href={`/reports/${(completedMeeting.race_reports as any)[0].share_slug}`}
                style={{ fontSize: 13, color: 'var(--red)', textDecoration: 'none', fontWeight: 500 }}>
                Read race report →
              </Link>
            ) : (
              <Link href={`/races/${completedMeeting.meeting_key}`}
                style={{ fontSize: 13, color: 'var(--text-muted)', textDecoration: 'none' }}>
                View results →
              </Link>
            )}
          </div>
        )}

        {/* Favourite drivers */}
        <div className="card" style={{ padding: 20 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
            <div style={{ fontSize: 11, fontWeight: 600, letterSpacing: 1.5, textTransform: 'uppercase', color: 'var(--text-muted)' }}>
              Favourite Drivers
            </div>
            <Link href="/settings" style={{ fontSize: 12, color: 'var(--red)', textDecoration: 'none' }}>Edit</Link>
          </div>
          {favDrivers?.length ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {favDrivers.map((f: any) => (
                <Link key={f.driver_number} href={`/drivers/${f.driver_number}`}
                  style={{ display: 'flex', alignItems: 'center', gap: 10, textDecoration: 'none', color: 'inherit' }}>
                  <div style={{
                    width: 36, height: 36, borderRadius: '50%',
                    background: getTeamColor(f.drivers?.team_name ?? ''),
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: 12, fontWeight: 700, color: '#fff', flexShrink: 0,
                  }}>
                    {f.drivers?.name_acronym ?? '??'}
                  </div>
                  <div>
                    <div style={{ fontSize: 14, fontWeight: 500 }}>{f.drivers?.full_name ?? `#${f.driver_number}`}</div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{f.drivers?.team_name}</div>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>
              No favourites yet.{' '}
              <Link href="/settings" style={{ color: 'var(--red)', textDecoration: 'none' }}>Add drivers →</Link>
            </div>
          )}
        </div>

        {/* Favourite teams */}
        {(favTeams?.length ?? 0) > 0 && (
          <div className="card" style={{ padding: 20 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <div style={{ fontSize: 11, fontWeight: 600, letterSpacing: 1.5, textTransform: 'uppercase', color: 'var(--text-muted)' }}>
                Favourite Teams
              </div>
              <Link href="/settings" style={{ fontSize: 12, color: 'var(--red)', textDecoration: 'none' }}>Edit</Link>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {favTeams?.map((f: any) => (
                <Link key={f.team_name} href={`/teams/${f.team_name.toLowerCase().replace(/\s+/g, '-')}`}
                  style={{ textDecoration: 'none' }}>
                  <TeamBadge teamName={f.team_name} />
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Latest reports */}
      <div style={{ marginTop: 28 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <h2 style={{ fontSize: 16, fontWeight: 500 }}>Latest Race Reports</h2>
          <Link href="/reports" style={{ fontSize: 13, color: 'var(--red)', textDecoration: 'none' }}>
            View all →
          </Link>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {latestReports?.map((report: any) => (
            <Link key={report.id} href={`/reports/${report.share_slug}`}
              className="card card-interactive"
              style={{ padding: '16px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', textDecoration: 'none', color: 'inherit' }}>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 11, fontWeight: 600, letterSpacing: 1.5, textTransform: 'uppercase', color: 'var(--red)', marginBottom: 6 }}>
                  {countryFlagEmoji(report.meetings?.country_code ?? '')} {report.meetings?.grand_prix_name}
                </div>
                <div style={{ fontSize: 15, fontWeight: 500, lineHeight: 1.4, color: 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {report.headline}
                </div>
              </div>
              <span style={{ fontSize: 13, color: 'var(--text-muted)', marginLeft: 16, flexShrink: 0 }}>→</span>
            </Link>
          ))}
          {!latestReports?.length && (
            <div className="card" style={{ padding: 24, textAlign: 'center', color: 'var(--text-muted)', fontSize: 14 }}>
              Reports appear here after each Grand Prix. Check back after the next race.
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

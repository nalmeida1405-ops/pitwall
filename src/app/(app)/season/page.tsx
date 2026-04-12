import { createClient } from '@/lib/supabase/server'
import SeasonChartClient from '@/components/season/SeasonChartClient'

export const metadata = { title: 'Season Timeline' }

export default async function SeasonPage({
  searchParams,
}: {
  searchParams: Promise<{ season?: string }>
}) {
  const { season } = await searchParams
  const seasonYear = parseInt(season ?? '2025')
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const [{ data: reports }, { data: favDrivers }, { data: favTeams }] = await Promise.all([
    supabase
      .from('race_reports')
      .select('id, report_json, meetings(grand_prix_name, round_number, country_code)')
      .eq('status', 'ready')
      .eq('season_year', seasonYear)
      .order('created_at', { ascending: true }),
    supabase.from('user_favorite_drivers').select('driver_number').eq('user_id', user!.id),
    supabase.from('user_favorite_teams').select('team_name').eq('user_id', user!.id),
  ])

  // Build points-over-time dataset from report JSONs
  const rounds: {
    round: number
    grandPrix: string
    countryCode: string
    drivers: Record<number, { name: string; acronym: string; team: string; points: number }>
    teams: Record<string, { points: number }>
  }[] = []

  const cumPoints: Record<number, number> = {}
  const cumTeamPoints: Record<string, number> = {}

  for (const report of reports ?? []) {
    const json = report.report_json as any
    const meeting = report.meetings as any
    if (!json?.tables?.standingsImpactDrivers) continue

    const roundDrivers: Record<number, any> = {}
    for (const d of json.tables.standingsImpactDrivers) {
      roundDrivers[d.driverNumber] = {
        name: d.driverName,
        acronym: d.nameAcronym,
        team: d.teamName,
        points: d.points,
      }
    }

    const roundTeams: Record<string, any> = {}
    for (const t of json.tables.standingsImpactTeams ?? []) {
      roundTeams[t.teamName] = { points: t.points }
    }

    rounds.push({
      round: meeting?.round_number ?? rounds.length + 1,
      grandPrix: meeting?.grand_prix_name ?? `Round ${rounds.length + 1}`,
      countryCode: meeting?.country_code ?? '',
      drivers: roundDrivers,
      teams: roundTeams,
    })
  }

  // Extract top 6 drivers by final round points for default display
  const lastRound = rounds[rounds.length - 1]
  const top6Drivers = lastRound
    ? Object.entries(lastRound.drivers)
        .sort((a, b) => b[1].points - a[1].points)
        .slice(0, 6)
        .map(([num]) => parseInt(num))
    : []

  const favDriverNums = favDrivers?.map((f: any) => f.driver_number) ?? []

  return (
    <div>
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontSize: 24, fontWeight: 500, marginBottom: 4 }}>Season Timeline</h1>
        <p style={{ fontSize: 14, color: 'var(--text-muted)' }}>
          {seasonYear} championship battle · points progression over the season
        </p>
      </div>

      {rounds.length === 0 ? (
        <div className="card" style={{ padding: 40, textAlign: 'center', color: 'var(--text-muted)' }}>
          Season timeline builds as race reports are generated. Check back after the first race.
        </div>
      ) : (
        <SeasonChartClient
          rounds={rounds}
          top6Drivers={top6Drivers}
          favDriverNums={favDriverNums}
          seasonYear={seasonYear}
        />
      )}
    </div>
  )
}

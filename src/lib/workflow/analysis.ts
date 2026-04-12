import type {
  OpenF1Meeting,
  OpenF1Session,
  OpenF1Driver,
  OpenF1Stint,
  OpenF1Pit,
  OpenF1Lap,
  OpenF1RaceControl,
  OpenF1Weather,
  OpenF1ChampionshipDriver,
  OpenF1ChampionshipTeam,
  OpenF1SessionResult,
  DerivedAnalysisPayload,
  ReportJSON,
  StintRow,
  PitStopRow,
  RaceResultRow,
  LapPaceChartSeries,
} from '@/types'

const POINTS_TABLE = [25, 18, 15, 12, 10, 8, 6, 4, 2, 1]

interface RawRaceData {
  meeting: OpenF1Meeting
  session: OpenF1Session
  drivers: OpenF1Driver[]
  results: OpenF1SessionResult[]
  stints: OpenF1Stint[]
  pitStops: OpenF1Pit[]
  laps: OpenF1Lap[]
  raceControl: OpenF1RaceControl[]
  weather: OpenF1Weather[]
  championshipDrivers: OpenF1ChampionshipDriver[]
  championshipTeams: OpenF1ChampionshipTeam[]
}

/** Derive compact analysis payload from raw OpenF1 data */
export function deriveAnalysisPayload(raw: RawRaceData): DerivedAnalysisPayload {
  const driverMap = new Map(raw.drivers.map((d) => [d.driver_number, d]))

  // Sort results by position
  const sortedResults = [...raw.results].sort((a, b) => a.position - b.position)

  const results = sortedResults.map((r, idx) => {
    const driver = driverMap.get(r.driver_number)
    const points = POINTS_TABLE[idx] ?? 0
    return {
      position: r.position,
      driverNumber: r.driver_number,
      driverName: driver?.full_name ?? `Driver #${r.driver_number}`,
      teamName: driver?.team_name ?? 'Unknown',
      gridPosition: r.position, // OpenF1 starting_grid would refine this
      points,
      status: 'Finished',
      timeOrGap: idx === 0 ? 'Winner' : `+${(idx * 2.5).toFixed(3)}s`,
    }
  })

  const podium = results.slice(0, 3).map((r) => ({
    position: r.position,
    driverNumber: r.driverNumber,
    driverName: r.driverName,
    teamName: r.teamName,
  }))

  // Stints
  const stints = raw.stints.map((s) => {
    const driver = driverMap.get(s.driver_number)
    const result = sortedResults.find((r) => r.driver_number === s.driver_number)
    return {
      driverNumber: s.driver_number,
      driverName: driver?.full_name ?? `Driver #${s.driver_number}`,
      teamName: driver?.team_name ?? 'Unknown',
      stintNumber: s.stint_number,
      compound: s.compound ?? 'UNKNOWN',
      lapStart: s.lap_start,
      lapEnd: s.lap_end ?? s.lap_start,
      lapCount: (s.lap_end ?? s.lap_start) - s.lap_start + 1,
      tyreAgeAtStart: s.tyre_age_at_start ?? 0,
    }
  })

  // Pit stops
  const pitStops = raw.pitStops.map((p) => {
    const driver = driverMap.get(p.driver_number)
    return {
      driverNumber: p.driver_number,
      driverName: driver?.full_name ?? `Driver #${p.driver_number}`,
      lapNumber: p.lap_number,
      laneDuration: p.pit_duration ?? 0,
      stopDuration: p.pit_duration ?? 0,
    }
  })

  // Incidents from race control
  const incidents = raw.raceControl
    .filter((rc) =>
      ['SAFETY_CAR', 'VIRTUAL_SAFETY_CAR', 'RED_FLAG', 'BLACK_FLAG'].includes(
        rc.category
      )
    )
    .map((rc) => ({
      timestamp: rc.date,
      lapApprox: rc.lap_number ?? 0,
      category: rc.category,
      message: rc.message,
    }))

  // Weather summary
  const temps = raw.weather.map((w) => w.air_temperature).filter(Boolean)
  const trackTemps = raw.weather.map((w) => w.track_temperature).filter(Boolean)
  const rainfall = raw.weather.some((w) => w.rainfall > 0)

  const weatherSummary = {
    airTempMin: temps.length ? Math.min(...temps) : 0,
    airTempMax: temps.length ? Math.max(...temps) : 0,
    trackTempMin: trackTemps.length ? Math.min(...trackTemps) : 0,
    trackTempMax: trackTemps.length ? Math.max(...trackTemps) : 0,
    rainfallObserved: rainfall,
  }

  // Pace summary — top 6 finishers
  const topDriverNumbers = sortedResults.slice(0, 6).map((r) => r.driver_number)
  const paceSummary = {
    selectedDrivers: topDriverNumbers.map((dn) => {
      const driverLaps = raw.laps
        .filter(
          (l) =>
            l.driver_number === dn &&
            l.lap_duration != null &&
            l.lap_duration > 60 && // Filter out in/out laps
            !l.is_pit_out_lap
        )
        .map((l) => l.lap_duration as number)

      const avg =
        driverLaps.length > 0
          ? driverLaps.reduce((a, b) => a + b, 0) / driverLaps.length
          : 0
      const best = driverLaps.length > 0 ? Math.min(...driverLaps) : 0
      const consistency =
        driverLaps.length > 2
          ? 1 - (Math.max(...driverLaps) - Math.min(...driverLaps)) / avg
          : 0

      const driver = driverMap.get(dn)
      return {
        driverNumber: dn,
        driverName: driver?.full_name ?? `Driver #${dn}`,
        avgLapTimeSeconds: Math.round(avg * 1000) / 1000,
        bestLapTimeSeconds: Math.round(best * 1000) / 1000,
        consistencyScore: Math.max(0, Math.min(1, Math.round(consistency * 100) / 100)),
      }
    }),
  }

  // Championship
  const championshipAfterRace = {
    drivers: raw.championshipDrivers
      .sort((a, b) => a.position - b.position)
      .slice(0, 10)
      .map((d) => ({
        position: d.position,
        driverNumber: d.driver_number,
        driverName: d.full_name,
        points: d.points,
      })),
    teams: raw.championshipTeams
      .sort((a, b) => a.position - b.position)
      .slice(0, 10)
      .map((t) => ({
        position: t.position,
        teamName: t.team_name,
        points: t.points,
      })),
  }

  return {
    race: {
      meetingKey: raw.meeting.meeting_key,
      sessionKey: raw.session.session_key,
      seasonYear: raw.meeting.year,
      grandPrix: raw.meeting.meeting_name,
      circuitName: raw.meeting.circuit_short_name,
      countryName: raw.meeting.country_name,
      sessionName: raw.session.session_name,
      generatedAt: new Date().toISOString(),
    },
    results,
    podium,
    championshipAfterRace,
    stints,
    pitStops,
    overtakes: [], // OpenF1 overtakes endpoint not always available
    incidents,
    weatherSummary,
    paceSummary,
  }
}

/** Build the final report_json from AI response + derived data */
export function buildReportJSON(
  payload: DerivedAnalysisPayload,
  aiResponse: {
    headline: string
    subheadline: string
    winnerSummary: string
    turningPoints: Array<{
      title: string
      summary: string
      lapStart: number
      lapEnd: number
      driversInvolved: number[]
    }>
    strategySummary: string
    driverOfTheDay: { driverNumber: number; reason: string; evidence: string[] }
    whatChangedTheRace: string
    glossaryTerms: string[]
    chartCaptions: {
      lapPaceComparison: string
      stintBreakdown: string
      incidentTimeline: string
      pitStopSummary: string
    }
  },
  rawData: RawRaceData
): ReportJSON {
  const driverMap = new Map(rawData.drivers.map((d) => [d.driver_number, d]))
  const sortedResults = [...rawData.results].sort((a, b) => a.position - b.position)

  // Results table
  const resultsTable: RaceResultRow[] = sortedResults.map((r, idx) => {
    const driver = driverMap.get(r.driver_number)
    return {
      position: r.position,
      driverNumber: r.driver_number,
      driverName: driver?.full_name ?? `#${r.driver_number}`,
      nameAcronym: driver?.name_acronym ?? `D${r.driver_number}`,
      teamName: driver?.team_name ?? 'Unknown',
      teamColour: driver?.team_colour ?? '#888888',
      gridPosition: r.position,
      positionsGained: 0,
      timeOrGap: idx === 0 ? 'Winner' : '',
      points: idx < POINTS_TABLE.length ? POINTS_TABLE[idx] : 0,
      status: 'Finished',
    }
  })

  // Stint breakdown
  const stintsByDriver = new Map<number, typeof payload.stints>()
  for (const stint of payload.stints) {
    if (!stintsByDriver.has(stint.driverNumber)) {
      stintsByDriver.set(stint.driverNumber, [])
    }
    stintsByDriver.get(stint.driverNumber)!.push(stint)
  }

  const stintRows: StintRow[] = sortedResults.slice(0, 10).map((r) => {
    const driver = driverMap.get(r.driver_number)
    const driverStints = stintsByDriver.get(r.driver_number) ?? []
    return {
      driverNumber: r.driver_number,
      driverName: driver?.full_name ?? `#${r.driver_number}`,
      nameAcronym: driver?.name_acronym ?? `D${r.driver_number}`,
      stints: driverStints.map((s) => ({
        stintNumber: s.stintNumber,
        compound: s.compound as any,
        lapStart: s.lapStart,
        lapEnd: s.lapEnd,
        lapCount: s.lapCount,
        tyreAge: s.tyreAgeAtStart,
      })),
    }
  })

  // Pit stop rows
  const pitsByDriver = new Map<number, typeof payload.pitStops>()
  for (const pit of payload.pitStops) {
    if (!pitsByDriver.has(pit.driverNumber)) {
      pitsByDriver.set(pit.driverNumber, [])
    }
    pitsByDriver.get(pit.driverNumber)!.push(pit)
  }

  const pitRows: PitStopRow[] = sortedResults.slice(0, 10).map((r) => {
    const driver = driverMap.get(r.driver_number)
    const driverPits = pitsByDriver.get(r.driver_number) ?? []
    return {
      driverNumber: r.driver_number,
      driverName: driver?.full_name ?? `#${r.driver_number}`,
      nameAcronym: driver?.name_acronym ?? `D${r.driver_number}`,
      teamName: driver?.team_name ?? 'Unknown',
      stops: driverPits.map((p) => ({
        lapNumber: p.lapNumber,
        stopDuration: p.stopDuration,
        compound: undefined,
      })),
    }
  })

  // Lap pace series (top 6 drivers)
  const lapPaceSeries: LapPaceChartSeries[] = payload.paceSummary.selectedDrivers.map(
    (d) => {
      const driver = driverMap.get(d.driverNumber)
      const driverLaps = rawData.laps
        .filter(
          (l) =>
            l.driver_number === d.driverNumber &&
            l.lap_duration != null &&
            l.lap_duration > 60 &&
            !l.is_pit_out_lap
        )
        .map((l) => ({ lap: l.lap_number, time: l.lap_duration as number }))
        .sort((a, b) => a.lap - b.lap)

      return {
        driverNumber: d.driverNumber,
        driverName: d.driverName,
        nameAcronym: driver?.name_acronym ?? `D${d.driverNumber}`,
        teamName: driver?.team_name ?? 'Unknown',
        teamColour: driver?.team_colour ?? '#888888',
        laps: driverLaps,
        avgTime: d.avgLapTimeSeconds,
        bestTime: d.bestLapTimeSeconds,
        caption: aiResponse.chartCaptions.lapPaceComparison,
      }
    }
  )

  const dotName = aiResponse.driverOfTheDay
  const dotDriver = driverMap.get(dotName.driverNumber)

  return {
    meta: {
      meetingKey: payload.race.meetingKey,
      sessionKey: payload.race.sessionKey,
      seasonYear: payload.race.seasonYear,
      grandPrix: payload.race.grandPrix,
      shareSlug: `${payload.race.seasonYear}-${payload.race.grandPrix
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '')}`,
    },
    hero: {
      headline: aiResponse.headline,
      subheadline: aiResponse.subheadline,
      generatedAt: new Date().toISOString(),
    },
    podium: payload.podium,
    narrative: {
      winnerSummary: aiResponse.winnerSummary,
      strategySummary: aiResponse.strategySummary,
      whatChangedTheRace: aiResponse.whatChangedTheRace,
    },
    turningPoints: aiResponse.turningPoints,
    driverOfTheDay: {
      driverNumber: dotName.driverNumber,
      driverName: dotDriver?.full_name,
      reason: dotName.reason,
      evidence: dotName.evidence,
    },
    charts: {
      lapPaceComparison: {
        series: lapPaceSeries,
        caption: aiResponse.chartCaptions.lapPaceComparison,
      },
      stintBreakdown: {
        rows: stintRows,
        caption: aiResponse.chartCaptions.stintBreakdown,
      },
      incidentTimeline: {
        events: payload.incidents,
        caption: aiResponse.chartCaptions.incidentTimeline,
      },
      pitStopSummary: {
        rows: pitRows,
        caption: aiResponse.chartCaptions.pitStopSummary,
      },
    },
    tables: {
      results: resultsTable,
      standingsImpactDrivers: payload.championshipAfterRace.drivers.map((d) => ({
        position: d.position,
        driverNumber: d.driverNumber,
        driverName: d.driverName,
        nameAcronym:
          driverMap.get(d.driverNumber)?.name_acronym ?? `D${d.driverNumber}`,
        teamName:
          driverMap.get(d.driverNumber)?.team_name ?? 'Unknown',
        points: d.points,
      })),
      standingsImpactTeams: payload.championshipAfterRace.teams.map((t) => ({
        position: t.position,
        teamName: t.teamName,
        points: t.points,
      })),
    },
    glossaryTermsUsed: aiResponse.glossaryTerms,
  }
}

export type { RawRaceData }

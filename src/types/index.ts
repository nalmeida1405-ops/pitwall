// ─────────────────────────────────────────────────────────────
// Pitwall — Core Types
// ─────────────────────────────────────────────────────────────

// ── Database row types ────────────────────────────────────────

export interface Season {
  year: number
  is_current: boolean
  created_at: string
}

export interface Meeting {
  meeting_key: number
  season_year: number
  grand_prix_name: string
  official_name: string
  country_name: string
  country_code: string
  circuit_name: string
  location: string
  start_date: string
  end_date: string
  round_number: number
  slug: string
  created_at: string
  updated_at: string
}

export interface Session {
  session_key: number
  meeting_key: number
  session_name: string
  session_type: string
  date_start: string
  date_end: string | null
  created_at: string
  updated_at: string
}

export interface Driver {
  driver_number: number
  full_name: string
  first_name: string
  last_name: string
  broadcast_name: string
  name_acronym: string
  team_name: string
  country_code: string
  headshot_url: string | null
  created_at: string
  updated_at: string
}

export interface Team {
  team_name: string
  slug: string
  team_colour: string | null
  created_at: string
  updated_at: string
}

export interface Profile {
  id: string
  display_name: string | null
  created_at: string
  updated_at: string
  onboarding_completed: boolean
}

export interface UserDashboardPreferences {
  user_id: string
  theme: 'light' | 'dark' | 'system'
  density: 'comfortable' | 'compact'
  layout_json: DashboardLayout | null
  visible_widgets: WidgetId[]
  default_season: number
  glossary_tooltips_enabled: boolean
  created_at: string
  updated_at: string
}

export interface UserFavoriteDriver {
  id: string
  user_id: string
  driver_number: number
  created_at: string
}

export interface UserFavoriteTeam {
  id: string
  user_id: string
  team_name: string
  created_at: string
}

export interface ReportBookmark {
  id: string
  user_id: string
  report_id: string
  created_at: string
}

export type ReportStatus = 'pending' | 'processing' | 'ready' | 'failed'
export type ReportSource = 'ai' | 'fallback'

export interface RaceReport {
  id: string
  meeting_key: number
  session_key: number
  season_year: number
  title: string
  status: ReportStatus
  share_slug: string
  public_share_enabled: boolean
  headline: string | null
  subheadline: string | null
  summary: string | null
  report_json: ReportJSON | null
  source_data_hash: string | null
  ai_provider: string | null
  ai_model: string | null
  report_source: ReportSource | null
  generated_at: string | null
  error_message: string | null
  created_at: string
  updated_at: string
}

export interface JobRun {
  id: string
  job_type: string
  meeting_key: number | null
  session_key: number | null
  status: 'started' | 'success' | 'failed'
  attempt_count: number
  log_json: Record<string, unknown> | null
  error_message: string | null
  started_at: string
  finished_at: string | null
}

export interface GlossaryTerm {
  id: string
  slug: string
  term: string
  short_definition: string
  long_definition: string
  aliases: string[]
  created_at: string
  updated_at: string
}

// ── Dashboard widget types ────────────────────────────────────

export type WidgetId =
  | 'upcoming_race'
  | 'driver_standings'
  | 'constructor_standings'
  | 'favorite_drivers'
  | 'favorite_teams'
  | 'latest_reports'
  | 'recommended_reports'
  | 'quick_links'

export interface DashboardLayout {
  widgets: WidgetConfig[]
}

export interface WidgetConfig {
  id: WidgetId
  visible: boolean
  order: number
}

// ── Report JSON (stored in DB, powers the UI) ─────────────────

export interface ReportJSON {
  meta: ReportMeta
  hero: ReportHero
  podium: PodiumEntry[]
  narrative: ReportNarrative
  turningPoints: TurningPoint[]
  driverOfTheDay: DriverOfTheDay
  charts: ReportCharts
  tables: ReportTables
  glossaryTermsUsed: string[]
}

export interface ReportMeta {
  meetingKey: number
  sessionKey: number
  seasonYear: number
  grandPrix: string
  shareSlug: string
}

export interface ReportHero {
  headline: string
  subheadline: string
  generatedAt: string
}

export interface PodiumEntry {
  position: number
  driverNumber: number
  driverName: string
  teamName: string
  timeOrGap?: string
  points?: number
}

export interface ReportNarrative {
  winnerSummary: string
  strategySummary: string
  whatChangedTheRace: string
}

export interface TurningPoint {
  title: string
  summary: string
  lapStart: number
  lapEnd: number
  driversInvolved: number[]
}

export interface DriverOfTheDay {
  driverNumber: number
  driverName?: string
  reason: string
  evidence: string[]
}

export interface ReportCharts {
  lapPaceComparison: LapPaceChart
  stintBreakdown: StintBreakdownChart
  incidentTimeline: IncidentTimelineChart
  pitStopSummary: PitStopSummaryChart
}

export interface LapPaceChartSeries {
  driverNumber: number
  driverName: string
  nameAcronym: string
  teamName: string
  teamColour: string
  laps: { lap: number; time: number }[]
  avgTime: number
  bestTime: number
  caption?: string
}

export interface LapPaceChart {
  series: LapPaceChartSeries[]
  caption?: string
}

export interface StintRow {
  driverNumber: number
  driverName: string
  nameAcronym: string
  stints: StintDetail[]
}

export interface StintDetail {
  stintNumber: number
  compound: TyreCompound
  lapStart: number
  lapEnd: number
  lapCount: number
  tyreAge: number
}

export type TyreCompound = 'SOFT' | 'MEDIUM' | 'HARD' | 'INTERMEDIATE' | 'WET' | 'UNKNOWN'

export interface StintBreakdownChart {
  rows: StintRow[]
  caption?: string
}

export interface IncidentEvent {
  timestamp: string
  lapApprox: number
  category: string
  message: string
}

export interface IncidentTimelineChart {
  events: IncidentEvent[]
  caption?: string
}

export interface PitStopRow {
  driverNumber: number
  driverName: string
  nameAcronym: string
  teamName: string
  stops: PitStopDetail[]
}

export interface PitStopDetail {
  lapNumber: number
  stopDuration: number
  compound?: TyreCompound
}

export interface PitStopSummaryChart {
  rows: PitStopRow[]
  caption?: string
}

export interface ReportTables {
  results: RaceResultRow[]
  standingsImpactDrivers: StandingsImpactRow[]
  standingsImpactTeams: StandingsImpactTeamRow[]
}

export interface RaceResultRow {
  position: number
  driverNumber: number
  driverName: string
  nameAcronym: string
  teamName: string
  teamColour: string
  gridPosition: number
  positionsGained: number
  timeOrGap: string
  points: number
  status: string
}

export interface StandingsImpactRow {
  position: number
  driverNumber: number
  driverName: string
  nameAcronym: string
  teamName: string
  points: number
  pointsChange?: number
}

export interface StandingsImpactTeamRow {
  position: number
  teamName: string
  points: number
  pointsChange?: number
}

// ── OpenF1 API types ──────────────────────────────────────────

export interface OpenF1Meeting {
  meeting_key: number
  meeting_name: string
  meeting_official_name: string
  location: string
  country_key: number
  country_code: string
  country_name: string
  circuit_key: number
  circuit_short_name: string
  date_start: string
  gmt_offset: string
  year: number
}

export interface OpenF1Session {
  session_key: number
  session_name: string
  session_type: string
  meeting_key: number
  date_start: string
  date_end: string
  year: number
}

export interface OpenF1Driver {
  driver_number: number
  full_name: string
  first_name: string
  last_name: string
  broadcast_name: string
  name_acronym: string
  team_name: string
  team_colour: string
  country_code: string
  headshot_url: string | null
  session_key: number
  meeting_key: number
}

export interface OpenF1SessionResult {
  driver_number: number
  position: number
  session_key: number
  meeting_key: number
}

export interface OpenF1Stint {
  session_key: number
  meeting_key: number
  driver_number: number
  stint_number: number
  lap_start: number
  lap_end: number
  compound: string
  tyre_age_at_start: number
}

export interface OpenF1Pit {
  session_key: number
  meeting_key: number
  driver_number: number
  lap_number: number
  pit_duration: number
  date: string
}

export interface OpenF1Lap {
  session_key: number
  meeting_key: number
  driver_number: number
  lap_number: number
  lap_duration: number | null
  i1_speed: number | null
  i2_speed: number | null
  st_speed: number | null
  date_start: string
  duration_sector_1: number | null
  duration_sector_2: number | null
  duration_sector_3: number | null
  is_pit_out_lap: boolean
}

export interface OpenF1RaceControl {
  session_key: number
  meeting_key: number
  date: string
  lap_number: number | null
  category: string
  flag: string | null
  scope: string | null
  sector: number | null
  message: string
  driver_number: number | null
}

export interface OpenF1Weather {
  session_key: number
  meeting_key: number
  date: string
  air_temperature: number
  track_temperature: number
  humidity: number
  pressure: number
  rainfall: number
  wind_direction: number
  wind_speed: number
}

export interface OpenF1ChampionshipDriver {
  driver_number: number
  full_name: string
  broadcast_name: string
  name_acronym: string
  team_name: string
  points: number
  position: number
  meeting_key: number
}

export interface OpenF1ChampionshipTeam {
  team_name: string
  points: number
  position: number
  meeting_key: number
}

// ── Workflow types ────────────────────────────────────────────

export interface JobInput {
  jobType: 'race_report_generation'
  meetingKey: number
  sessionKey: number
  seasonYear: number
  meetingName: string
  sessionName: string
  triggeredBy: 'cron' | 'manual'
  requestedAt: string
}

export interface DerivedAnalysisPayload {
  race: {
    meetingKey: number
    sessionKey: number
    seasonYear: number
    grandPrix: string
    circuitName: string
    countryName: string
    sessionName: string
    generatedAt: string
  }
  results: Array<{
    position: number
    driverNumber: number
    driverName: string
    teamName: string
    gridPosition: number
    points: number
    status: string
    timeOrGap: string
  }>
  podium: Array<{
    position: number
    driverNumber: number
    driverName: string
    teamName: string
  }>
  championshipAfterRace: {
    drivers: Array<{
      position: number
      driverNumber: number
      driverName: string
      points: number
    }>
    teams: Array<{
      position: number
      teamName: string
      points: number
    }>
  }
  stints: Array<{
    driverNumber: number
    driverName: string
    teamName: string
    stintNumber: number
    compound: string
    lapStart: number
    lapEnd: number
    lapCount: number
    tyreAgeAtStart: number
  }>
  pitStops: Array<{
    driverNumber: number
    driverName: string
    lapNumber: number
    laneDuration: number
    stopDuration: number
  }>
  overtakes: Array<{
    timestamp: string
    lapApprox: number
    overtakingDriverNumber: number
    overtakenDriverNumber: number
    position: number
  }>
  incidents: Array<{
    timestamp: string
    lapApprox: number
    category: string
    message: string
  }>
  weatherSummary: {
    airTempMin: number
    airTempMax: number
    trackTempMin: number
    trackTempMax: number
    rainfallObserved: boolean
  }
  paceSummary: {
    selectedDrivers: Array<{
      driverNumber: number
      driverName: string
      avgLapTimeSeconds: number
      bestLapTimeSeconds: number
      consistencyScore: number
    }>
  }
}

export interface AIReportResponse {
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
  driverOfTheDay: {
    driverNumber: number
    reason: string
    evidence: string[]
  }
  whatChangedTheRace: string
  glossaryTerms: string[]
  chartCaptions: {
    lapPaceComparison: string
    stintBreakdown: string
    incidentTimeline: string
    pitStopSummary: string
  }
}

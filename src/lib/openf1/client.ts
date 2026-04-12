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
} from '@/types'

const BASE_URL = process.env.OPENF1_BASE_URL || 'https://api.openf1.org/v1'

async function fetchOpenF1<T>(
  endpoint: string,
  params: Record<string, string | number> = {}
): Promise<T[]> {
  const url = new URL(`${BASE_URL}/${endpoint}`)
  Object.entries(params).forEach(([k, v]) => url.searchParams.set(k, String(v)))

  const res = await fetch(url.toString(), {
    headers: { Accept: 'application/json' },
    next: { revalidate: 300 }, // 5-minute cache for most calls
  })

  if (!res.ok) {
    throw new Error(`OpenF1 ${endpoint} failed: ${res.status} ${res.statusText}`)
  }

  return res.json()
}

// ── Meetings ──────────────────────────────────────────────────

export async function getMeetings(year: number): Promise<OpenF1Meeting[]> {
  return fetchOpenF1<OpenF1Meeting>('meetings', { year })
}

export async function getMeeting(meetingKey: number): Promise<OpenF1Meeting | null> {
  const results = await fetchOpenF1<OpenF1Meeting>('meetings', { meeting_key: meetingKey })
  return results[0] ?? null
}

// ── Sessions ─────────────────────────────────────────────────

export async function getSessions(meetingKey: number): Promise<OpenF1Session[]> {
  return fetchOpenF1<OpenF1Session>('sessions', { meeting_key: meetingKey })
}

export async function getRaceSession(meetingKey: number): Promise<OpenF1Session | null> {
  const sessions = await fetchOpenF1<OpenF1Session>('sessions', {
    meeting_key: meetingKey,
    session_name: 'Race',
  })
  return sessions[0] ?? null
}

export async function getSessionsByYear(year: number): Promise<OpenF1Session[]> {
  return fetchOpenF1<OpenF1Session>('sessions', { year })
}

// ── Drivers ──────────────────────────────────────────────────

export async function getDriversForSession(sessionKey: number): Promise<OpenF1Driver[]> {
  return fetchOpenF1<OpenF1Driver>('drivers', { session_key: sessionKey })
}

// ── Results ───────────────────────────────────────────────────

export async function getSessionResults(sessionKey: number): Promise<OpenF1SessionResult[]> {
  return fetchOpenF1<OpenF1SessionResult>('session_result', { session_key: sessionKey })
}

export async function getStartingGrid(sessionKey: number): Promise<OpenF1SessionResult[]> {
  // Starting grid is linked to race session
  return fetchOpenF1<OpenF1SessionResult>('position', {
    session_key: sessionKey,
    // First position data = starting grid approximation
  })
}

// ── Championship standings ─────────────────────────────────────

export async function getChampionshipDrivers(
  meetingKey: number
): Promise<OpenF1ChampionshipDriver[]> {
  return fetchOpenF1<OpenF1ChampionshipDriver>('championship_drivers', {
    meeting_key: meetingKey,
  })
}

export async function getChampionshipTeams(
  meetingKey: number
): Promise<OpenF1ChampionshipTeam[]> {
  return fetchOpenF1<OpenF1ChampionshipTeam>('championship_teams', {
    meeting_key: meetingKey,
  })
}

// ── Stints ────────────────────────────────────────────────────

export async function getStints(sessionKey: number): Promise<OpenF1Stint[]> {
  return fetchOpenF1<OpenF1Stint>('stints', { session_key: sessionKey })
}

// ── Pit stops ─────────────────────────────────────────────────

export async function getPitStops(sessionKey: number): Promise<OpenF1Pit[]> {
  return fetchOpenF1<OpenF1Pit>('pit', { session_key: sessionKey })
}

// ── Laps ─────────────────────────────────────────────────────

export async function getLaps(
  sessionKey: number,
  driverNumber?: number
): Promise<OpenF1Lap[]> {
  const params: Record<string, string | number> = { session_key: sessionKey }
  if (driverNumber) params.driver_number = driverNumber
  return fetchOpenF1<OpenF1Lap>('laps', params)
}

// ── Race control / Incidents ──────────────────────────────────

export async function getRaceControl(sessionKey: number): Promise<OpenF1RaceControl[]> {
  return fetchOpenF1<OpenF1RaceControl>('race_control', { session_key: sessionKey })
}

// ── Weather ───────────────────────────────────────────────────

export async function getWeather(sessionKey: number): Promise<OpenF1Weather[]> {
  return fetchOpenF1<OpenF1Weather>('weather', { session_key: sessionKey })
}

// ── Derived helpers ───────────────────────────────────────────

/** Check if a race session is complete (has a date_end set and it's in the past) */
export function isSessionComplete(session: OpenF1Session): boolean {
  if (!session.date_end) return false
  return new Date(session.date_end) < new Date()
}

/** Get the most recent race session key for a given year */
export async function getLatestCompletedRaceSession(
  year: number
): Promise<{ session: OpenF1Session; meeting: OpenF1Meeting } | null> {
  const sessions = await getSessionsByYear(year)
  const raceSessions = sessions
    .filter((s) => s.session_name === 'Race' && isSessionComplete(s))
    .sort((a, b) => new Date(b.date_start).getTime() - new Date(a.date_start).getTime())

  if (raceSessions.length === 0) return null

  const session = raceSessions[0]
  const meeting = await getMeeting(session.meeting_key)
  if (!meeting) return null

  return { session, meeting }
}

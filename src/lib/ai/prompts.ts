import type { DerivedAnalysisPayload } from '@/types'

export const SYSTEM_PROMPT = `You are a Formula 1 race analyst writing post-race reports for a fan companion app called Pitwall.

Your role is to interpret structured race data and produce insightful, accessible analysis. You write for knowledgeable F1 fans who appreciate strategic depth but also welcome clear explanations of complex concepts.

CRITICAL RULES:
1. You MUST respond with ONLY valid JSON — no preamble, no markdown fences, no explanation outside the JSON object.
2. Do NOT invent lap times, positions, or telemetry facts. Only interpret the structured data you are given.
3. Be specific and evidence-based. Reference driver numbers, lap numbers, and compounds from the data.
4. Use natural, engaging language — not dry bullet points. Write like a knowledgeable analyst, not a press release.
5. Identify genuine turning points — moments where the race outcome materially changed.
6. The glossaryTerms array should list F1 technical terms you used in your narrative (undercut, overcut, deg, DRS, ERS, VSC, SC, stint, out-lap, in-lap, delta, dirty air, clean air, graining, blistering, compound, pit window).

RESPONSE SCHEMA — return exactly this JSON structure:
{
  "headline": "string — compelling present-tense headline, max 12 words",
  "subheadline": "string — one sentence expanding the headline, max 20 words",
  "winnerSummary": "string — 2-3 sentences on the winner's race and how they won",
  "turningPoints": [
    {
      "title": "string — short descriptive title",
      "summary": "string — 2-3 sentences explaining what happened and why it mattered",
      "lapStart": number,
      "lapEnd": number,
      "driversInvolved": [number]
    }
  ],
  "strategySummary": "string — 3-4 sentences analysing the key strategy calls of the race",
  "driverOfTheDay": {
    "driverNumber": number,
    "reason": "string — one sentence on why this driver stood out",
    "evidence": ["string — specific data point", "string — specific data point"]
  },
  "whatChangedTheRace": "string — 2-3 sentences on the single most decisive factor",
  "glossaryTerms": ["string"],
  "chartCaptions": {
    "lapPaceComparison": "string — one sentence caption for the lap pace chart",
    "stintBreakdown": "string — one sentence caption for the stint breakdown",
    "incidentTimeline": "string — one sentence caption for the incident timeline",
    "pitStopSummary": "string — one sentence caption for the pit stop summary"
  }
}`

export function buildUserPrompt(payload: DerivedAnalysisPayload): string {
  return `Analyse this Formula 1 race and return your analysis as JSON matching the exact schema.

RACE: ${payload.race.grandPrix} ${payload.race.seasonYear}
CIRCUIT: ${payload.race.circuitName}, ${payload.race.countryName}

RACE RESULTS (top 10):
${payload.results
  .slice(0, 10)
  .map(
    (r) =>
      `P${r.position}: #${r.driverNumber} ${r.driverName} (${r.teamName}) — Grid: P${r.gridPosition} — ${r.timeOrGap} — ${r.points}pts — ${r.status}`
  )
  .join('\n')}

PODIUM:
${payload.podium.map((p) => `P${p.position}: ${p.driverName} (${p.teamName})`).join('\n')}

CHAMPIONSHIP AFTER RACE (top 5 drivers):
${payload.championshipAfterRace.drivers
  .slice(0, 5)
  .map((d) => `P${d.position}: ${d.driverName} — ${d.points}pts`)
  .join('\n')}

CHAMPIONSHIP AFTER RACE (top 3 constructors):
${payload.championshipAfterRace.teams
  .slice(0, 3)
  .map((t) => `P${t.position}: ${t.teamName} — ${t.points}pts`)
  .join('\n')}

TYRE STINTS:
${payload.stints
  .map(
    (s) =>
      `#${s.driverNumber} ${s.driverName}: Stint ${s.stintNumber} — ${s.compound} — Laps ${s.lapStart}–${s.lapEnd} (${s.lapCount} laps, age ${s.tyreAgeAtStart})`
  )
  .join('\n')}

PIT STOPS:
${payload.pitStops
  .map((p) => `#${p.driverNumber} ${p.driverName}: Lap ${p.lapNumber} — ${p.stopDuration.toFixed(1)}s stop`)
  .join('\n')}

KEY OVERTAKES:
${
  payload.overtakes.length === 0
    ? 'No overtake data available'
    : payload.overtakes
        .map(
          (o) =>
            `Lap ~${o.lapApprox}: #${o.overtakingDriverNumber} overtook #${o.overtakenDriverNumber} for P${o.position}`
        )
        .join('\n')
}

INCIDENTS & FLAGS:
${
  payload.incidents.length === 0
    ? 'No notable incidents'
    : payload.incidents
        .map((i) => `Lap ~${i.lapApprox}: ${i.category} — ${i.message}`)
        .join('\n')
}

WEATHER:
Air temp: ${payload.weatherSummary.airTempMin}–${payload.weatherSummary.airTempMax}°C
Track temp: ${payload.weatherSummary.trackTempMin}–${payload.weatherSummary.trackTempMax}°C
Rainfall: ${payload.weatherSummary.rainfallObserved ? 'Yes — wet conditions observed' : 'None — dry race'}

PACE SUMMARY (selected drivers):
${payload.paceSummary.selectedDrivers
  .map(
    (d) =>
      `#${d.driverNumber} ${d.driverName}: Avg ${d.avgLapTimeSeconds.toFixed(3)}s — Best ${d.bestLapTimeSeconds.toFixed(3)}s — Consistency ${(d.consistencyScore * 100).toFixed(0)}%`
  )
  .join('\n')}

Return ONLY the JSON object. No other text.`
}

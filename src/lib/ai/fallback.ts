import type { DerivedAnalysisPayload, AIReportResponse } from '@/types'

/**
 * Generates a deterministic fallback report from structured race data.
 * Used only when the AI provider fails after 2 retries.
 * Produces a complete, readable report — just without AI narrative depth.
 */
export function generateFallbackReport(
  payload: DerivedAnalysisPayload
): AIReportResponse {
  const winner = payload.podium[0]
  const p2 = payload.podium[1]
  const p3 = payload.podium[2]

  const winnerResult = payload.results.find((r) => r.position === 1)
  const winnerStints = payload.stints.filter(
    (s) => s.driverNumber === winner.driverNumber
  )
  const compounds = winnerStints.map((s) => s.compound).join(', ')

  const headline = `${winner.driverName.split(' ').pop()} wins the ${payload.race.grandPrix}`
  const subheadline = `${winner.driverName} takes victory at ${payload.race.circuitName} ahead of ${p2?.driverName ?? 'the field'}.`

  const winnerSummary = [
    `${winner.driverName} (${winner.teamName}) won the ${payload.race.grandPrix}`,
    winnerResult?.gridPosition
      ? ` starting from P${winnerResult.gridPosition}`
      : '',
    `, completing the race in ${winnerResult?.timeOrGap ?? 'a competitive time'}.`,
    winnerStints.length > 0
      ? ` The winning strategy used ${winnerStints.length} stint${winnerStints.length > 1 ? 's' : ''} on ${compounds} compound${winnerStints.length > 1 ? 's' : ''}.`
      : '',
  ]
    .filter(Boolean)
    .join('')

  // Find key incidents for turning points
  const safetyCars = payload.incidents.filter((i) =>
    ['SAFETY_CAR', 'VIRTUAL_SAFETY_CAR', 'RED_FLAG'].includes(i.category)
  )

  const turningPoints = []

  // Pit stop window turning point
  if (payload.pitStops.length > 0) {
    const firstStop = payload.pitStops.reduce((a, b) =>
      a.lapNumber < b.lapNumber ? a : b
    )
    turningPoints.push({
      title: 'Pit stop cycle begins',
      summary: `The pit stop cycle opened on lap ${firstStop.lapNumber} when ${payload.results.find((r) => r.driverNumber === firstStop.driverNumber)?.driverName ?? `driver #${firstStop.driverNumber}`} made their first stop. Teams' strategic decisions here shaped the race outcome.`,
      lapStart: Math.max(1, firstStop.lapNumber - 1),
      lapEnd: firstStop.lapNumber + 3,
      driversInvolved: payload.pitStops
        .filter((p) => Math.abs(p.lapNumber - firstStop.lapNumber) <= 2)
        .map((p) => p.driverNumber)
        .slice(0, 4),
    })
  }

  // Safety car turning point if applicable
  if (safetyCars.length > 0) {
    const sc = safetyCars[0]
    turningPoints.push({
      title: `${sc.category === 'SAFETY_CAR' ? 'Safety Car' : sc.category === 'VIRTUAL_SAFETY_CAR' ? 'Virtual Safety Car' : 'Red Flag'} deployed`,
      summary: `${sc.message} on lap ${sc.lapApprox ?? 'unknown'}. This neutralised the race and forced teams to reassess their strategies.`,
      lapStart: Math.max(1, (sc.lapApprox ?? 1) - 1),
      lapEnd: (sc.lapApprox ?? 1) + 5,
      driversInvolved: [winner.driverNumber, p2?.driverNumber].filter(
        Boolean
      ) as number[],
    })
  }

  // Winner overtake turning point if applicable
  const winnerOvertakes = payload.overtakes.filter(
    (o) => o.overtakingDriverNumber === winner.driverNumber && o.position <= 3
  )
  if (winnerOvertakes.length > 0) {
    const ot = winnerOvertakes[0]
    turningPoints.push({
      title: 'Race leader changes',
      summary: `${winner.driverName} moved to the front around lap ${ot.lapApprox}, making a decisive move that proved to be the turning point in their victory.`,
      lapStart: Math.max(1, ot.lapApprox - 1),
      lapEnd: ot.lapApprox + 2,
      driversInvolved: [ot.overtakingDriverNumber, ot.overtakenDriverNumber],
    })
  }

  if (turningPoints.length === 0) {
    turningPoints.push({
      title: 'Race strategy plays out',
      summary: `The race unfolded through the pit stop phase with ${winner.driverName} emerging in the lead after completing their strategy.`,
      lapStart: 1,
      lapEnd: 5,
      driversInvolved: [winner.driverNumber],
    })
  }

  // Strategy summary
  const uniqueCompounds = [...new Set(payload.stints.map((s) => s.compound))]
  const strategySummary = [
    `The ${payload.race.grandPrix} was a ${uniqueCompounds.join('/')} compound race.`,
    ` ${winner.driverName} ran a ${winnerStints.length}-stop strategy`,
    winnerStints.length > 0 ? ` (${compounds})` : '',
    `, which proved to be the optimal approach.`,
    payload.weatherSummary.rainfallObserved
      ? ' Rainfall during the race added strategic complexity.'
      : '',
  ]
    .filter(Boolean)
    .join('')

  // Driver of the day — winner by default, or best overtake performer
  const driverOfTheDay = {
    driverNumber: winner.driverNumber,
    reason: `${winner.driverName} delivered a controlled and composed performance to take victory at ${payload.race.circuitName}.`,
    evidence: [
      `Won from P${winnerResult?.gridPosition ?? '?'} on the grid`,
      `Completed a ${winnerStints.length}-stop strategy on ${compounds}`,
    ],
  }

  const whatChangedTheRace =
    safetyCars.length > 0
      ? `The ${safetyCars[0].category === 'SAFETY_CAR' ? 'safety car' : 'VSC'} period on lap ${safetyCars[0].lapApprox ?? '?'} was the decisive moment — it reset gaps and forced strategic calls that determined the final order.`
      : `The pit stop phase was decisive, with ${winner.driverName}'s team executing their strategy cleanly to secure the win.`

  const chartCaptions = {
    lapPaceComparison: `Lap-by-lap pace for the top finishers at ${payload.race.circuitName}.`,
    stintBreakdown: `Tyre strategy for every driver — stints, compounds and lap counts.`,
    incidentTimeline: `Race control events including safety cars and flag periods.`,
    pitStopSummary: `Pit stop durations and lap numbers for all drivers.`,
  }

  const glossaryTerms = ['stint', 'compound', 'deg']
  if (safetyCars.some((s) => s.category === 'SAFETY_CAR'))
    glossaryTerms.push('sc')
  if (safetyCars.some((s) => s.category === 'VIRTUAL_SAFETY_CAR'))
    glossaryTerms.push('vsc')
  if (payload.stints.some((s) => s.lapCount > 20)) glossaryTerms.push('deg')

  return {
    headline,
    subheadline,
    winnerSummary,
    turningPoints: turningPoints.slice(0, 3),
    strategySummary,
    driverOfTheDay,
    whatChangedTheRace,
    glossaryTerms: [...new Set(glossaryTerms)],
    chartCaptions,
  }
}

import { z } from 'zod'

export const AIReportResponseSchema = z.object({
  headline: z.string().min(5).max(120),
  subheadline: z.string().min(5).max(200),
  winnerSummary: z.string().min(20),
  turningPoints: z
    .array(
      z.object({
        title: z.string().min(3),
        summary: z.string().min(20),
        lapStart: z.number().int().min(1),
        lapEnd: z.number().int().min(1),
        driversInvolved: z.array(z.number().int()).min(1),
      })
    )
    .min(1)
    .max(6),
  strategySummary: z.string().min(20),
  driverOfTheDay: z.object({
    driverNumber: z.number().int().min(1),
    reason: z.string().min(10),
    evidence: z.array(z.string().min(5)).min(1).max(4),
  }),
  whatChangedTheRace: z.string().min(20),
  glossaryTerms: z.array(z.string()).default([]),
  chartCaptions: z.object({
    lapPaceComparison: z.string().min(5),
    stintBreakdown: z.string().min(5),
    incidentTimeline: z.string().min(5),
    pitStopSummary: z.string().min(5),
  }),
})

export type ValidatedAIResponse = z.infer<typeof AIReportResponseSchema>

export function parseAIResponse(raw: string): ValidatedAIResponse {
  // Strip possible markdown fences the model may add despite instructions
  const cleaned = raw
    .trim()
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim()

  const parsed = JSON.parse(cleaned)
  return AIReportResponseSchema.parse(parsed)
}

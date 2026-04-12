import type { DerivedAnalysisPayload, AIReportResponse } from '@/types'

export interface AIProvider {
  name: string
  model: string
  generateReport(payload: DerivedAnalysisPayload): Promise<AIReportResponse>
}

export class AIProviderError extends Error {
  constructor(
    message: string,
    public readonly provider: string,
    public readonly retryable: boolean = true
  ) {
    super(message)
    this.name = 'AIProviderError'
  }
}

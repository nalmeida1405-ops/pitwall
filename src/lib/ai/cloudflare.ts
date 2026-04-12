import type { DerivedAnalysisPayload, AIReportResponse } from '@/types'
import type { AIProvider } from './provider'
import { AIProviderError } from './provider'
import { SYSTEM_PROMPT, buildUserPrompt } from './prompts'
import { parseAIResponse } from './schema'

export class CloudflareAIProvider implements AIProvider {
  name = 'cloudflare'
  model: string

  constructor() {
    this.model =
      process.env.CLOUDFLARE_AI_MODEL || '@cf/meta/llama-3.1-8b-instruct'
  }

  async generateReport(payload: DerivedAnalysisPayload): Promise<AIReportResponse> {
    const accountId = process.env.CLOUDFLARE_ACCOUNT_ID
    const apiToken = process.env.CLOUDFLARE_API_TOKEN

    if (!accountId || !apiToken) {
      throw new AIProviderError(
        'Cloudflare credentials not configured',
        this.name,
        false
      )
    }

    const url = `https://api.cloudflare.com/client/v4/accounts/${accountId}/ai/run/${this.model}`
    const userPrompt = buildUserPrompt(payload)

    const body = {
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        { role: 'user', content: userPrompt },
      ],
      max_tokens: 2048,
      temperature: 0.3, // Low temp for consistent structured output
    }

    const res = await fetch(url, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    })

    if (!res.ok) {
      const text = await res.text().catch(() => '')
      throw new AIProviderError(
        `Cloudflare AI request failed: ${res.status} — ${text}`,
        this.name,
        res.status >= 500 || res.status === 429
      )
    }

    const data = await res.json()

    // Cloudflare Workers AI wraps response in { result: { response: string } }
    const rawText: string =
      data?.result?.response ?? data?.response ?? JSON.stringify(data)

    try {
      return parseAIResponse(rawText)
    } catch (err) {
      throw new AIProviderError(
        `Invalid AI response structure: ${err instanceof Error ? err.message : String(err)}`,
        this.name,
        true
      )
    }
  }
}

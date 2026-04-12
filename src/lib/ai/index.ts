import type { AIProvider } from './provider'
import { CloudflareAIProvider } from './cloudflare'

let _provider: AIProvider | null = null

export function getAIProvider(): AIProvider {
  if (_provider) return _provider

  const providerName = process.env.AI_PROVIDER || 'cloudflare'

  switch (providerName) {
    case 'cloudflare':
      _provider = new CloudflareAIProvider()
      break
    default:
      console.warn(`Unknown AI_PROVIDER "${providerName}", falling back to Cloudflare`)
      _provider = new CloudflareAIProvider()
  }

  return _provider
}

export { AIProviderError } from './provider'
export type { AIProvider } from './provider'

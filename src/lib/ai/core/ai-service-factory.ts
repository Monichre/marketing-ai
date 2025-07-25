/**
 * AI Service Factory
 * Creates appropriate AI service instances based on configuration
 */

import { z } from 'zod'
import { IAIService } from './base-ai-service'
import { OpenAIServiceEnhanced, OpenAIConfig, OpenAIConfigSchema } from './openai-service-enhanced'
import { AnthropicServiceEnhanced, AnthropicConfig, AnthropicConfigSchema } from './anthropic-service-enhanced'

// Provider configuration schemas
export const ProviderConfigSchema = z.discriminatedUnion('provider', [
  z.object({
    provider: z.literal('openai'),
    config: OpenAIConfigSchema,
  }),
  z.object({
    provider: z.literal('anthropic'),
    config: AnthropicConfigSchema,
  }),
])

export type ProviderConfig = z.infer<typeof ProviderConfigSchema>

// Service factory class
export class AIServiceFactory {
  private static instances = new Map<string, IAIService>()

  /**
   * Create an AI service instance
   */
  static create(providerConfig: ProviderConfig): IAIService {
    // Create cache key from provider and API key
    const cacheKey = `${providerConfig.provider}:${providerConfig.config.apiKey.slice(-8)}`
    
    // Return cached instance if available
    if (this.instances.has(cacheKey)) {
      return this.instances.get(cacheKey)!
    }

    let service: IAIService

    switch (providerConfig.provider) {
      case 'openai':
        service = new OpenAIServiceEnhanced(providerConfig.config as OpenAIConfig)
        break
      case 'anthropic':
        service = new AnthropicServiceEnhanced(providerConfig.config as AnthropicConfig)
        break
      default:
        throw new Error(`Unsupported AI provider: ${(providerConfig as any).provider}`)
    }

    // Cache the instance
    this.instances.set(cacheKey, service)
    return service
  }

  /**
   * Create service from environment variables
   */
  static fromEnvironment(provider: 'openai' | 'anthropic'): IAIService {
    switch (provider) {
      case 'openai': {
        const apiKey = process.env.OPENAI_API_KEY
        if (!apiKey) {
          throw new Error('OPENAI_API_KEY environment variable is required')
        }
        
        const config: OpenAIConfig = {
          apiKey,
          organization: process.env.OPENAI_ORGANIZATION,
          project: process.env.OPENAI_PROJECT,
          timeout: process.env.OPENAI_TIMEOUT ? parseInt(process.env.OPENAI_TIMEOUT) : 30000,
          maxRetries: process.env.OPENAI_MAX_RETRIES ? parseInt(process.env.OPENAI_MAX_RETRIES) : 3,
          rateLimitRpm: process.env.OPENAI_RATE_LIMIT_RPM ? parseInt(process.env.OPENAI_RATE_LIMIT_RPM) : 3500,
          rateLimitTpm: process.env.OPENAI_RATE_LIMIT_TPM ? parseInt(process.env.OPENAI_RATE_LIMIT_TPM) : 200000,
          defaultModel: process.env.OPENAI_DEFAULT_MODEL || 'gpt-4o',
          defaultTemperature: process.env.OPENAI_DEFAULT_TEMPERATURE ? parseFloat(process.env.OPENAI_DEFAULT_TEMPERATURE) : 0.7,
          defaultMaxTokens: process.env.OPENAI_DEFAULT_MAX_TOKENS ? parseInt(process.env.OPENAI_DEFAULT_MAX_TOKENS) : 4096,
        }

        return this.create({ provider: 'openai', config })
      }

      case 'anthropic': {
        const apiKey = process.env.ANTHROPIC_API_KEY
        if (!apiKey) {
          throw new Error('ANTHROPIC_API_KEY environment variable is required')
        }
        
        const config: AnthropicConfig = {
          apiKey,
          timeout: process.env.ANTHROPIC_TIMEOUT ? parseInt(process.env.ANTHROPIC_TIMEOUT) : 60000,
          maxRetries: process.env.ANTHROPIC_MAX_RETRIES ? parseInt(process.env.ANTHROPIC_MAX_RETRIES) : 3,
          rateLimitRpm: process.env.ANTHROPIC_RATE_LIMIT_RPM ? parseInt(process.env.ANTHROPIC_RATE_LIMIT_RPM) : 1000,
          rateLimitTpm: process.env.ANTHROPIC_RATE_LIMIT_TPM ? parseInt(process.env.ANTHROPIC_RATE_LIMIT_TPM) : 40000,
          defaultModel: process.env.ANTHROPIC_DEFAULT_MODEL || 'claude-opus-4-20250514',
          defaultTemperature: process.env.ANTHROPIC_DEFAULT_TEMPERATURE ? parseFloat(process.env.ANTHROPIC_DEFAULT_TEMPERATURE) : 0.7,
          defaultMaxTokens: process.env.ANTHROPIC_DEFAULT_MAX_TOKENS ? parseInt(process.env.ANTHROPIC_DEFAULT_MAX_TOKENS) : 8000,
          enableThinking: process.env.ANTHROPIC_ENABLE_THINKING === 'true',
        }

        return this.create({ provider: 'anthropic', config })
      }

      default:
        throw new Error(`Unsupported provider: ${provider}`)
    }
  }

  /**
   * Get a service by provider name (convenience method)
   */
  static getService(provider: 'openai' | 'anthropic'): IAIService {
    return this.fromEnvironment(provider)
  }

  /**
   * Clear cached instances (useful for testing)
   */
  static clearCache(): void {
    this.instances.clear()
  }

  /**
   * Health check all cached services
   */
  static async healthCheck(): Promise<Record<string, boolean>> {
    const results: Record<string, boolean> = {}
    
    for (const [key, service] of Array.from(this.instances.entries())) {
      try {
        results[key] = await service.isHealthy()
      } catch {
        results[key] = false
      }
    }
    
    return results
  }

  /**
   * Get usage stats for all cached services
   */
  static async getUsageStats(): Promise<Record<string, any>> {
    const results: Record<string, any> = {}
    
    for (const [key, service] of Array.from(this.instances.entries())) {
      try {
        results[key] = await service.getUsageStats()
      } catch (error) {
        results[key] = { error: error instanceof Error ? error.message : 'Unknown error' }
      }
    }
    
    return results
  }
}

// Convenience functions for common use cases
export const createOpenAIService = (config?: Partial<OpenAIConfig>): IAIService => {
  const fullConfig: OpenAIConfig = {
    apiKey: process.env.OPENAI_API_KEY || '',
    organization: process.env.OPENAI_ORGANIZATION,
    project: process.env.OPENAI_PROJECT,
    timeout: 30000,
    maxRetries: 3,
    rateLimitRpm: 3500,
    rateLimitTpm: 200000,
    defaultModel: 'gpt-4o',
    defaultTemperature: 0.7,
    defaultMaxTokens: 4096,
    ...config
  }

  return AIServiceFactory.create({ provider: 'openai', config: fullConfig })
}

export const createAnthropicService = (config?: Partial<AnthropicConfig>): IAIService => {
  const fullConfig: AnthropicConfig = {
    apiKey: process.env.ANTHROPIC_API_KEY || '',
    timeout: 60000,
    maxRetries: 3,
    rateLimitRpm: 1000,
    rateLimitTpm: 40000,
    defaultModel: 'claude-opus-4-20250514',
    defaultTemperature: 0.7,
    defaultMaxTokens: 8000,
    enableThinking: false,
    ...config
  }

  return AIServiceFactory.create({ provider: 'anthropic', config: fullConfig })
}

// Export the factory and types
export { IAIService, OpenAIConfig, AnthropicConfig }
/**
 * AI Service Helpers
 * Utility functions for common AI service operations
 */

import { z } from 'zod'
import { 
  AIServiceFactory, 
  type IAIService, 
  type AIRequest, 
  type AIResponse,
  AIServiceError 
} from '../core'

/**
 * Get the default AI service (OpenAI)
 */
export function getDefaultAIService(): IAIService {
  return AIServiceFactory.fromEnvironment('openai')
}

/**
 * Get AI service by provider name
 */
export function getAIService(provider: 'openai' | 'anthropic'): IAIService {
  return AIServiceFactory.fromEnvironment(provider)
}

/**
 * Simple text completion with automatic error handling
 */
export async function completeText(
  prompt: string,
  options?: {
    provider?: 'openai' | 'anthropic'
    model?: string
    temperature?: number
    maxTokens?: number
    systemPrompt?: string
  }
): Promise<string> {
  const service = getAIService(options?.provider || 'openai')
  
  const messages: AIRequest['messages'] = []
  
  if (options?.systemPrompt) {
    messages.push({ role: 'system', content: options.systemPrompt })
  }
  
  messages.push({ role: 'user', content: prompt })

  try {
    const response = await service.generateCompletion({
      messages,
      model: options?.model,
      temperature: options?.temperature,
      maxTokens: options?.maxTokens,
    })
    
    return response.content
  } catch (error) {
    if (error instanceof AIServiceError) {
      throw new Error(`AI service error: ${error.message}`)
    }
    throw error
  }
}

/**
 * Extract structured data with schema validation
 */
export async function extractStructuredData<T>(
  prompt: string,
  schema: z.ZodSchema<T>,
  options?: {
    provider?: 'openai' | 'anthropic'
    model?: string
    temperature?: number
    systemPrompt?: string
  }
): Promise<T> {
  const service = getAIService(options?.provider || 'openai')
  
  const messages: AIRequest['messages'] = []
  
  if (options?.systemPrompt) {
    messages.push({ role: 'system', content: options.systemPrompt })
  }
  
  messages.push({ role: 'user', content: prompt })

  try {
    return await service.generateStructuredOutput(
      {
        messages,
        model: options?.model,
        temperature: options?.temperature,
      },
      schema
    )
  } catch (error) {
    if (error instanceof AIServiceError) {
      throw new Error(`AI service error: ${error.message}`)
    }
    throw error
  }
}

/**
 * Chat completion with conversation history
 */
export async function chatCompletion(
  messages: Array<{ role: 'system' | 'user' | 'assistant'; content: string }>,
  options?: {
    provider?: 'openai' | 'anthropic'
    model?: string
    temperature?: number
    maxTokens?: number
    tools?: Array<{
      name: string
      description: string
      parameters: z.ZodSchema
    }>
  }
): Promise<AIResponse> {
  const service = getAIService(options?.provider || 'openai')

  try {
    return await service.generateCompletion({
      messages,
      model: options?.model,
      temperature: options?.temperature,
      maxTokens: options?.maxTokens,
      tools: options?.tools,
    })
  } catch (error) {
    if (error instanceof AIServiceError) {
      throw new Error(`AI service error: ${error.message}`)
    }
    throw error
  }
}

/**
 * Calculate the approximate cost of a request
 */
export function estimateCost(
  provider: 'openai' | 'anthropic',
  model: string,
  promptTokens: number,
  completionTokens: number
): number {
  const service = getAIService(provider)
  
  if (provider === 'openai' && 'calculateCost' in service) {
    return (service as any).calculateCost(model, promptTokens, completionTokens)
  }
  
  if (provider === 'anthropic' && 'calculateCost' in service) {
    return (service as any).calculateCost(model, promptTokens, completionTokens)
  }
  
  return 0
}

/**
 * Validate that AI services are properly configured
 */
export async function validateAIServices(): Promise<{
  openai: boolean
  anthropic: boolean
  errors: string[]
}> {
  const results = { openai: false, anthropic: false, errors: [] as string[] }
  
  // Test OpenAI
  try {
    const openaiService = getAIService('openai')
    results.openai = await openaiService.isHealthy()
  } catch (error) {
    results.errors.push(`OpenAI: ${error instanceof Error ? error.message : 'Unknown error'}`)
  }
  
  // Test Anthropic
  try {
    const anthropicService = getAIService('anthropic')
    results.anthropic = await anthropicService.isHealthy()
  } catch (error) {
    results.errors.push(`Anthropic: ${error instanceof Error ? error.message : 'Unknown error'}`)
  }
  
  return results
}

/**
 * Get usage statistics for all AI services
 */
export async function getAIUsageStats(): Promise<Record<string, any>> {
  return AIServiceFactory.getUsageStats()
}

/**
 * Migration helper: Convert old OpenAI service calls to new format
 */
export function createLegacyOpenAIService(apiKey: string) {
  const service = AIServiceFactory.create({
    provider: 'openai',
    config: {
      apiKey,
      defaultModel: 'gpt-4o',
      defaultTemperature: 0.7,
      defaultMaxTokens: 4096,
      timeout: 30000,
      maxRetries: 3,
      rateLimitRpm: 3500,
      rateLimitTpm: 200000,
    }
  })

  return {
    // Legacy method names for backward compatibility
    async createCompletion(params: {
      model: string
      messages: Array<{ role: string; content: string }>
      temperature?: number
      max_tokens?: number
    }) {
      return service.generateCompletion({
        messages: params.messages as AIRequest['messages'],
        model: params.model,
        temperature: params.temperature,
        maxTokens: params.max_tokens,
      })
    },

    // Direct access to enhanced service
    enhanced: service,
  }
}

// Common schemas for structured extraction
export const CommonSchemas = {
  CompanyInfo: z.object({
    name: z.string().nullable(),
    industry: z.string().nullable(),
    employeeCount: z.number().nullable(),
    headquarters: z.string().nullable(),
    website: z.string().nullable(),
    foundedYear: z.number().nullable(),
  }),

  PersonInfo: z.object({
    name: z.string().nullable(),
    title: z.string().nullable(),
    company: z.string().nullable(),
    email: z.string().nullable(),
    linkedIn: z.string().nullable(),
  }),

  TechStack: z.object({
    languages: z.array(z.string()).nullable(),
    frameworks: z.array(z.string()).nullable(),
    databases: z.array(z.string()).nullable(),
    cloud: z.array(z.string()).nullable(),
    tools: z.array(z.string()).nullable(),
  }),

  FinancialInfo: z.object({
    revenue: z.string().nullable(),
    fundingStage: z.string().nullable(),
    totalFunding: z.string().nullable(),
    lastFundingDate: z.string().nullable(),
    valuation: z.string().nullable(),
  }),
}
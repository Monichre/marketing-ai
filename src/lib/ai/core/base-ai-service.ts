/**
 * Base AI Service Interface and Implementation
 * Provides consistent abstraction for all AI service providers
 */

import { z } from 'zod'

// Configuration schemas
export const BaseAIConfigSchema = z.object({
  apiKey: z.string().min(1, 'API key is required'),
  timeout: z.number().default(30000),
  maxRetries: z.number().default(3),
  rateLimitRpm: z.number().optional(),
  rateLimitTpm: z.number().optional(),
})

export type BaseAIConfig = z.infer<typeof BaseAIConfigSchema>

// Request/Response types
export interface AIRequest {
  messages: Array<{
    role: 'system' | 'user' | 'assistant'
    content: string
  }>
  model?: string
  temperature?: number
  maxTokens?: number
  tools?: AITool[]
  responseFormat?: 'text' | 'json'
  metadata?: Record<string, unknown>
}

export interface AIResponse {
  content: string
  usage?: {
    promptTokens: number
    completionTokens: number
    totalTokens: number
  }
  model: string
  finishReason: 'stop' | 'length' | 'tool_calls' | 'content_filter'
  toolCalls?: AIToolCall[]
  metadata?: Record<string, unknown>
}

export interface AITool {
  name: string
  description: string
  parameters: z.ZodSchema
}

export interface AIToolCall {
  id: string
  name: string
  arguments: Record<string, unknown>
}

// Error types
export class AIServiceError extends Error {
  constructor(
    message: string,
    public code: string,
    public statusCode?: number,
    public provider?: string,
    public retryable = false
  ) {
    super(message)
    this.name = 'AIServiceError'
  }
}

export class AIRateLimitError extends AIServiceError {
  constructor(provider: string, resetTime?: Date) {
    super(
      `Rate limit exceeded for ${provider}${resetTime ? `. Resets at ${resetTime.toISOString()}` : ''}`,
      'RATE_LIMIT_EXCEEDED',
      429,
      provider,
      true
    )
    this.name = 'AIRateLimitError'
  }
}

export class AIQuotaExceededError extends AIServiceError {
  constructor(provider: string) {
    super(
      `Quota exceeded for ${provider}`,
      'QUOTA_EXCEEDED',
      402,
      provider,
      false
    )
    this.name = 'AIQuotaExceededError'
  }
}

export class AIModelNotFoundError extends AIServiceError {
  constructor(model: string, provider: string) {
    super(
      `Model ${model} not found for provider ${provider}`,
      'MODEL_NOT_FOUND',
      404,
      provider,
      false
    )
    this.name = 'AIModelNotFoundError'
  }
}

// Base service interface
export interface IAIService {
  readonly provider: string
  readonly config: BaseAIConfig
  
  // Core methods
  generateCompletion(request: AIRequest): Promise<AIResponse>
  generateStructuredOutput<T>(
    request: Omit<AIRequest, 'responseFormat'>,
    schema: z.ZodSchema<T>
  ): Promise<T>
  
  // Utility methods
  validateRequest(request: AIRequest): Promise<void>
  calculateTokens(text: string): number
  getAvailableModels(): Promise<string[]>
  
  // Health and monitoring
  isHealthy(): Promise<boolean>
  getUsageStats(): Promise<{
    requestsToday: number
    tokensUsedToday: number
    quotaRemaining?: number
  }>
}

// Abstract base class with common functionality
export abstract class BaseAIService implements IAIService {
  abstract readonly provider: string
  
  constructor(public readonly config: BaseAIConfig) {}
  
  abstract generateCompletion(request: AIRequest): Promise<AIResponse>
  
  async generateStructuredOutput<T>(
    request: Omit<AIRequest, 'responseFormat'>,
    schema: z.ZodSchema<T>
  ): Promise<T> {
    const response = await this.generateCompletion({
      ...request,
      responseFormat: 'json'
    })
    
    try {
      const parsed = JSON.parse(response.content)
      return schema.parse(parsed)
    } catch (error) {
      if (error instanceof z.ZodError) {
        throw new AIServiceError(
          `Invalid response format: ${error.message}`,
          'INVALID_RESPONSE_FORMAT',
          400,
          this.provider
        )
      }
      throw new AIServiceError(
        'Failed to parse JSON response',
        'JSON_PARSE_ERROR',
        400,
        this.provider
      )
    }
  }
  
  async validateRequest(request: AIRequest): Promise<void> {
    // Validate message structure
    if (!Array.isArray(request.messages) || request.messages.length === 0) {
      throw new AIServiceError(
        'Messages array is required and cannot be empty',
        'INVALID_REQUEST',
        400,
        this.provider
      )
    }
    
    // Validate message roles and content
    for (const message of request.messages) {
      if (!['system', 'user', 'assistant'].includes(message.role)) {
        throw new AIServiceError(
          `Invalid message role: ${message.role}`,
          'INVALID_MESSAGE_ROLE',
          400,
          this.provider
        )
      }
      
      if (!message.content || typeof message.content !== 'string') {
        throw new AIServiceError(
          'Message content is required and must be a string',
          'INVALID_MESSAGE_CONTENT',
          400,
          this.provider
        )
      }
    }
    
    // Validate tools if provided
    if (request.tools) {
      for (const tool of request.tools) {
        if (!tool.name || !tool.description || !tool.parameters) {
          throw new AIServiceError(
            'Tools must have name, description, and parameters',
            'INVALID_TOOL_DEFINITION',
            400,
            this.provider
          )
        }
      }
    }
  }
  
  calculateTokens(text: string): number {
    // Simple approximation: 1 token ≈ 4 characters
    // More sophisticated implementations should use proper tokenizers
    return Math.ceil(text.length / 4)
  }
  
  abstract getAvailableModels(): Promise<string[]>
  abstract isHealthy(): Promise<boolean>
  abstract getUsageStats(): Promise<{
    requestsToday: number
    tokensUsedToday: number
    quotaRemaining?: number
  }>
  
  // Retry logic with exponential backoff
  protected async withRetry<T>(
    operation: () => Promise<T>,
    maxRetries = this.config.maxRetries
  ): Promise<T> {
    let lastError: Error
    
    for (let attempt = 0; attempt <= maxRetries; attempt++) {
      try {
        return await operation()
      } catch (error) {
        lastError = error as Error
        
        // Don't retry non-retryable errors
        if (error instanceof AIServiceError && !error.retryable) {
          throw error
        }
        
        // Don't retry on last attempt
        if (attempt === maxRetries) {
          break
        }
        
        // Wait before retry with exponential backoff
        const delay = Math.min(1000 * Math.pow(2, attempt), 10000)
        await new Promise(resolve => setTimeout(resolve, delay))
      }
    }
    
    throw lastError
  }
  
  // Rate limiting helper
  protected async checkRateLimit(): Promise<void> {
    if (this.config.rateLimitRpm || this.config.rateLimitTpm) {
      // Implementation depends on storage mechanism (Redis, memory, etc.)
      // This is a placeholder for rate limiting logic
    }
  }
}
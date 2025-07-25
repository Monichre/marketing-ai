/**
 * Enhanced Anthropic Service Implementation
 * Extends base AI service with Anthropic-specific functionality
 */

import Anthropic from '@anthropic-ai/sdk'
import { z } from 'zod'
import {
  BaseAIService,
  BaseAIConfig,
  AIRequest,
  AIResponse,
  AIServiceError,
  AIRateLimitError,
  AIQuotaExceededError,
  AIModelNotFoundError,
  AITool,
  AIToolCall
} from './base-ai-service'

// Anthropic-specific configuration
export const AnthropicConfigSchema = z.object({
  apiKey: z.string().min(1, 'Anthropic API key is required'),
  timeout: z.number().default(60000),
  maxRetries: z.number().default(3),
  rateLimitRpm: z.number().default(1000),
  rateLimitTpm: z.number().default(40000),
  defaultModel: z.string().default('claude-opus-4-20250514'),
  defaultTemperature: z.number().min(0).max(1).default(0.7),
  defaultMaxTokens: z.number().default(8000),
  enableThinking: z.boolean().default(false), // For interleaved thinking
})

export type AnthropicConfig = z.infer<typeof AnthropicConfigSchema>

// Model configurations
export const ANTHROPIC_MODELS = {
  'claude-opus-4-20250514': {
    maxTokens: 200000,
    supportsFunctions: true,
    supportsJson: true,
    supportsThinking: true,
    cost: { input: 15, output: 75 }, // per 1M tokens
  },
  'claude-3-5-sonnet-20241022': {
    maxTokens: 200000,
    supportsFunctions: true,
    supportsJson: true,
    supportsThinking: false,
    cost: { input: 3, output: 15 },
  },
  'claude-3-5-haiku-20241022': {
    maxTokens: 200000,
    supportsFunctions: true,
    supportsJson: true,
    supportsThinking: false,
    cost: { input: 1, output: 5 },
  },
  'claude-3-opus-20240229': {
    maxTokens: 200000,
    supportsFunctions: true,
    supportsJson: true,
    supportsThinking: false,
    cost: { input: 15, output: 75 },
  },
} as const

export type AnthropicModel = keyof typeof ANTHROPIC_MODELS

export class AnthropicServiceEnhanced extends BaseAIService {
  readonly provider = 'anthropic'
  private client: Anthropic
  private usage: { requests: number; tokens: number } = { requests: 0, tokens: 0 }

  constructor(config: AnthropicConfig) {
    super(config)
    
    this.client = new Anthropic({
      apiKey: config.apiKey,
      timeout: config.timeout,
      maxRetries: 0, // We handle retries ourselves
    })
  }

  async generateCompletion(request: AIRequest): Promise<AIResponse> {
    await this.validateRequest(request)
    await this.checkRateLimit()

    const model = request.model || (this.config as AnthropicConfig).defaultModel
    const modelConfig = ANTHROPIC_MODELS[model as AnthropicModel]
    
    if (!modelConfig) {
      throw new AIModelNotFoundError(model, this.provider)
    }

    return this.withRetry(async () => {
      try {
        const messages: Anthropic.MessageParam[] = request.messages
          .filter(msg => msg.role !== 'system') // System messages handled separately
          .map(msg => ({
            role: msg.role as 'user' | 'assistant',
            content: msg.content,
          }))

        // Extract system message
        const systemMessage = request.messages.find(msg => msg.role === 'system')

        const tools: Anthropic.Tool[] | undefined = request.tools?.map(tool => ({
          name: tool.name,
          description: tool.description,
          input_schema: {
            type: 'object',
            ...this.zodSchemaToJsonSchema(tool.parameters),
          } as Anthropic.Tool.InputSchema,
        }))

        const completionParams: Anthropic.MessageCreateParams = {
          model,
          messages,
          max_tokens: request.maxTokens ?? (this.config as AnthropicConfig).defaultMaxTokens,
          temperature: request.temperature ?? (this.config as AnthropicConfig).defaultTemperature,
          tools: tools?.length ? tools : undefined,
        }

        // Add system message if present
        if (systemMessage) {
          completionParams.system = systemMessage.content
        }

        // Enable thinking mode if supported and configured
        const config = this.config as AnthropicConfig
        if (config.enableThinking && modelConfig.supportsThinking) {
          (completionParams as any).thinking = {
            type: 'enabled',
            budget_tokens: 20000
          }
        }

        // Note: Beta API thinking mode temporarily disabled due to type compatibility
        // This can be re-enabled when type definitions are updated
        const response = await this.client.messages.create(completionParams)

        // Track usage
        if (response.usage) {
          this.usage.requests++
          this.usage.tokens += response.usage.input_tokens + response.usage.output_tokens
        }

        // Extract content and tool calls
        let textContent = ''
        const toolCalls: AIToolCall[] = []

        response.content.forEach(block => {
          if (block.type === 'text') {
            textContent += block.text
          } else if (block.type === 'tool_use') {
            toolCalls.push({
              id: block.id,
              name: block.name,
              arguments: block.input as Record<string, unknown>,
            })
          }
        })

        return {
          content: textContent,
          usage: response.usage ? {
            promptTokens: response.usage.input_tokens,
            completionTokens: response.usage.output_tokens,
            totalTokens: response.usage.input_tokens + response.usage.output_tokens,
          } : undefined,
          model: response.model,
          finishReason: this.mapStopReason(response.stop_reason),
          toolCalls: toolCalls.length > 0 ? toolCalls : undefined,
          metadata: {
            id: response.id,
            type: response.type,
            role: response.role,
          },
        }
      } catch (error) {
        throw this.handleAnthropicError(error)
      }
    })
  }

  async generateStructuredOutput<T>(
    request: Omit<AIRequest, 'responseFormat'>,
    schema: z.ZodSchema<T>
  ): Promise<T> {
    const model = request.model || (this.config as AnthropicConfig).defaultModel
    const modelConfig = ANTHROPIC_MODELS[model as AnthropicModel]
    
    if (!modelConfig?.supportsJson) {
      throw new AIServiceError(
        `Model ${model} does not support structured output`,
        'MODEL_UNSUPPORTED_FEATURE',
        400,
        this.provider
      )
    }

    // For Anthropic, we need to explicitly request JSON format in the prompt
    const enhancedRequest: AIRequest = {
      ...request,
      messages: [
        ...request.messages,
        {
          role: 'system',
          content: 'Please respond with valid JSON that matches the requested schema. Do not include any additional text or formatting.'
        }
      ]
    }

    const response = await this.generateCompletion(enhancedRequest)

    try {
      const parsed = JSON.parse(response.content)
      return schema.parse(parsed)
    } catch (error) {
      if (error instanceof z.ZodError) {
        throw new AIServiceError(
          `Structured output validation failed: ${error.message}`,
          'STRUCTURED_OUTPUT_VALIDATION',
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

  async getAvailableModels(): Promise<string[]> {
    // Anthropic doesn't provide a models endpoint, return configured models
    return Object.keys(ANTHROPIC_MODELS)
  }

  async isHealthy(): Promise<boolean> {
    try {
      // Simple test request to check API availability
      await this.client.messages.create({
        model: 'claude-3-5-haiku-20241022',
        messages: [{ role: 'user', content: 'Hi' }],
        max_tokens: 10,
      })
      return true
    } catch {
      return false
    }
  }

  async getUsageStats(): Promise<{
    requestsToday: number
    tokensUsedToday: number
    quotaRemaining?: number
  }> {
    return {
      requestsToday: this.usage.requests,
      tokensUsedToday: this.usage.tokens,
      // Note: Anthropic doesn't provide quota info in API responses
      // This would need to be tracked separately
    }
  }

  // Calculate cost for a request
  calculateCost(
    model: AnthropicModel,
    promptTokens: number,
    completionTokens: number
  ): number {
    const modelConfig = ANTHROPIC_MODELS[model]
    if (!modelConfig) return 0

    const inputCost = (promptTokens / 1_000_000) * modelConfig.cost.input
    const outputCost = (completionTokens / 1_000_000) * modelConfig.cost.output
    
    return inputCost + outputCost
  }

  // Enhanced token calculation for Anthropic models
  calculateTokens(text: string, model?: string): number {
    // Anthropic uses different tokenization than OpenAI
    // This is a simplified approximation - for production use tiktoken equivalent
    const avgCharsPerToken = 3.8 // Anthropic models typically use more tokens
    return Math.ceil(text.length / avgCharsPerToken)
  }

  private mapStopReason(reason: string | null): AIResponse['finishReason'] {
    switch (reason) {
      case 'end_turn': return 'stop'
      case 'max_tokens': return 'length'
      case 'tool_use': return 'tool_calls'
      case 'stop_sequence': return 'stop'
      default: return 'stop'
    }
  }

  private handleAnthropicError(error: unknown): AIServiceError {
    if (error instanceof Anthropic.APIError) {
      // Map Anthropic errors to our error types
      switch (error.status) {
        case 400:
          return new AIServiceError(
            error.message,
            'INVALID_REQUEST',
            400,
            this.provider
          )
        case 401:
          return new AIServiceError(
            'Invalid API key',
            'INVALID_API_KEY',
            401,
            this.provider
          )
        case 402:
          return new AIQuotaExceededError(this.provider)
        case 404:
          return new AIModelNotFoundError(
            error.message.includes('model') ? 'unknown' : 'endpoint',
            this.provider
          )
        case 429:
          return new AIRateLimitError(this.provider)
        case 500:
        case 502:
        case 503:
          return new AIServiceError(
            'Anthropic service temporarily unavailable',
            'SERVICE_UNAVAILABLE',
            error.status,
            this.provider,
            true // retryable
          )
        default:
          return new AIServiceError(
            error.message,
            'ANTHROPIC_API_ERROR',
            error.status || 500,
            this.provider
          )
      }
    }

    if (error instanceof Error) {
      return new AIServiceError(
        error.message,
        'UNKNOWN_ERROR',
        500,
        this.provider
      )
    }

    return new AIServiceError(
      'Unknown error occurred',
      'UNKNOWN_ERROR',
      500,
      this.provider
    )
  }

  private zodSchemaToJsonSchema(schema: z.ZodSchema): Record<string, unknown> {
    // Convert Zod schema to JSON Schema format for Anthropic tools
    // This is a simplified implementation - for production, use zod-to-json-schema
    
    if (schema instanceof z.ZodObject) {
      const shape = schema.shape
      const properties: Record<string, unknown> = {}
      const required: string[] = []

      for (const [key, value] of Object.entries(shape)) {
        if (value instanceof z.ZodString) {
          properties[key] = { type: 'string' }
        } else if (value instanceof z.ZodNumber) {
          properties[key] = { type: 'number' }
        } else if (value instanceof z.ZodBoolean) {
          properties[key] = { type: 'boolean' }
        } else if (value instanceof z.ZodArray) {
          properties[key] = { 
            type: 'array', 
            items: { type: 'string' } // Simplified - could be more sophisticated
          }
        } else if (value instanceof z.ZodEnum) {
          const enumValues = value._def.values
          properties[key] = { 
            type: 'string',
            enum: enumValues
          }
        } else {
          properties[key] = { type: 'string' } // Default fallback
        }

        // Check if field is required (not optional or nullable)
        if (!(value instanceof z.ZodOptional) && !(value instanceof z.ZodNullable)) {
          required.push(key)
        }
      }

      return {
        type: 'object',
        properties,
        required: required.length ? required : undefined,
      }
    }

    return { type: 'object' }
  }
}
/**
 * Enhanced OpenAI Service Implementation
 * Extends base AI service with OpenAI-specific functionality
 */

import OpenAI from 'openai'
import { z } from 'zod'
import { zodResponseFormat } from 'openai/helpers/zod'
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

// OpenAI-specific configuration
export const OpenAIConfigSchema = z.object({
  apiKey: z.string().min(1, 'OpenAI API key is required'),
  organization: z.string().optional(),
  project: z.string().optional(),
  timeout: z.number().default(30000),
  maxRetries: z.number().default(3),
  rateLimitRpm: z.number().default(3500),
  rateLimitTpm: z.number().default(200000),
  defaultModel: z.string().default('gpt-4o'),
  defaultTemperature: z.number().min(0).max(2).default(0.7),
  defaultMaxTokens: z.number().default(4096),
})

export type OpenAIConfig = z.infer<typeof OpenAIConfigSchema>

// Model configurations
export const OPENAI_MODELS = {
  'gpt-4o': {
    maxTokens: 128000,
    supportsFunctions: true,
    supportsJson: true,
    cost: { input: 5, output: 15 }, // per 1M tokens
  },
  'gpt-4o-mini': {
    maxTokens: 128000,
    supportsFunctions: true,
    supportsJson: true,
    cost: { input: 0.15, output: 0.6 },
  },
  'gpt-4-turbo': {
    maxTokens: 128000,
    supportsFunctions: true,
    supportsJson: true,
    cost: { input: 10, output: 30 },
  },
  'gpt-3.5-turbo': {
    maxTokens: 16385,
    supportsFunctions: true,
    supportsJson: true,
    cost: { input: 0.5, output: 1.5 },
  },
} as const

export type OpenAIModel = keyof typeof OPENAI_MODELS

export class OpenAIServiceEnhanced extends BaseAIService {
  readonly provider = 'openai'
  private client: OpenAI
  private usage: { requests: number; tokens: number } = { requests: 0, tokens: 0 }

  constructor(config: OpenAIConfig) {
    super(config)
    
    this.client = new OpenAI({
      apiKey: config.apiKey,
      organization: config.organization,
      project: config.project,
      timeout: config.timeout,
      maxRetries: 0, // We handle retries ourselves
    })
  }

  async generateCompletion(request: AIRequest): Promise<AIResponse> {
    await this.validateRequest(request)
    await this.checkRateLimit()

    const model = request.model || (this.config as OpenAIConfig).defaultModel
    const modelConfig = OPENAI_MODELS[model as OpenAIModel]
    
    if (!modelConfig) {
      throw new AIModelNotFoundError(model, this.provider)
    }

    return this.withRetry(async () => {
      try {
        const messages: OpenAI.ChatCompletionMessageParam[] = request.messages.map(msg => ({
          role: msg.role,
          content: msg.content,
        }))

        const tools: OpenAI.ChatCompletionTool[] | undefined = request.tools?.map(tool => ({
          type: 'function',
          function: {
            name: tool.name,
            description: tool.description,
            parameters: this.zodSchemaToJsonSchema(tool.parameters),
          },
        }))

        const completionParams: OpenAI.ChatCompletionCreateParams = {
          model,
          messages,
          temperature: request.temperature ?? (this.config as OpenAIConfig).defaultTemperature,
          max_tokens: request.maxTokens ?? (this.config as OpenAIConfig).defaultMaxTokens,
          tools: tools?.length ? tools : undefined,
        }

        // Add response format if JSON is requested
        if (request.responseFormat === 'json' && modelConfig.supportsJson) {
          completionParams.response_format = { type: 'json_object' }
        }

        const response = await this.client.chat.completions.create(completionParams)
        const choice = response.choices[0]
        
        if (!choice) {
          throw new AIServiceError(
            'No response choices received',
            'NO_RESPONSE_CHOICES',
            500,
            this.provider
          )
        }

        // Track usage
        if (response.usage) {
          this.usage.requests++
          this.usage.tokens += response.usage.total_tokens
        }

        // Extract tool calls if present
        const toolCalls: AIToolCall[] | undefined = choice.message.tool_calls?.map(tc => ({
          id: tc.id,
          name: tc.function.name,
          arguments: JSON.parse(tc.function.arguments),
        }))

        return {
          content: choice.message.content || '',
          usage: response.usage ? {
            promptTokens: response.usage.prompt_tokens,
            completionTokens: response.usage.completion_tokens,
            totalTokens: response.usage.total_tokens,
          } : undefined,
          model: response.model,
          finishReason: this.mapFinishReason(choice.finish_reason),
          toolCalls,
          metadata: {
            id: response.id,
            created: response.created,
            systemFingerprint: response.system_fingerprint,
          },
        }
      } catch (error) {
        throw this.handleOpenAIError(error)
      }
    })
  }

  async generateStructuredOutput<T>(
    request: Omit<AIRequest, 'responseFormat'>,
    schema: z.ZodSchema<T>
  ): Promise<T> {
    const model = request.model || (this.config as OpenAIConfig).defaultModel
    const modelConfig = OPENAI_MODELS[model as OpenAIModel]
    
    if (!modelConfig?.supportsJson) {
      throw new AIServiceError(
        `Model ${model} does not support structured output`,
        'MODEL_UNSUPPORTED_FEATURE',
        400,
        this.provider
      )
    }

    await this.validateRequest(request as AIRequest)
    await this.checkRateLimit()

    return this.withRetry(async () => {
      try {
        const messages: OpenAI.ChatCompletionMessageParam[] = request.messages.map(msg => ({
          role: msg.role,
          content: msg.content,
        }))

        const response = await this.client.chat.completions.create({
          model,
          messages,
          temperature: request.temperature ?? (this.config as OpenAIConfig).defaultTemperature,
          max_tokens: request.maxTokens ?? (this.config as OpenAIConfig).defaultMaxTokens,
          response_format: zodResponseFormat(schema, 'structured_output'),
        })

        const choice = response.choices[0]
        if (!choice?.message.content) {
          throw new AIServiceError(
            'No content in structured response',
            'NO_STRUCTURED_CONTENT',
            500,
            this.provider
          )
        }

        // Track usage
        if (response.usage) {
          this.usage.requests++
          this.usage.tokens += response.usage.total_tokens
        }

        const parsed = JSON.parse(choice.message.content)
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
        throw this.handleOpenAIError(error)
      }
    })
  }

  async getAvailableModels(): Promise<string[]> {
    try {
      const models = await this.client.models.list()
      return models.data
        .filter(model => model.id.startsWith('gpt-'))
        .map(model => model.id)
        .sort()
    } catch (error) {
      throw this.handleOpenAIError(error)
    }
  }

  async isHealthy(): Promise<boolean> {
    try {
      await this.client.models.list()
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
      // Note: OpenAI doesn't provide quota info in API responses
      // This would need to be tracked separately or estimated
    }
  }

  // Calculate cost for a request
  calculateCost(
    model: OpenAIModel,
    promptTokens: number,
    completionTokens: number
  ): number {
    const modelConfig = OPENAI_MODELS[model]
    if (!modelConfig) return 0

    const inputCost = (promptTokens / 1_000_000) * modelConfig.cost.input
    const outputCost = (completionTokens / 1_000_000) * modelConfig.cost.output
    
    return inputCost + outputCost
  }

  // Enhanced token calculation using OpenAI's tiktoken (if available)
  calculateTokens(text: string, model?: string): number {
    // This is a simplified approximation
    // For production use, integrate with tiktoken library
    const avgCharsPerToken = model?.startsWith('gpt-4') ? 3.5 : 4
    return Math.ceil(text.length / avgCharsPerToken)
  }

  private mapFinishReason(reason: string | null): AIResponse['finishReason'] {
    switch (reason) {
      case 'stop': return 'stop'
      case 'length': return 'length'
      case 'tool_calls': return 'tool_calls'
      case 'content_filter': return 'content_filter'
      default: return 'stop'
    }
  }

  private handleOpenAIError(error: unknown): AIServiceError {
    if (error instanceof OpenAI.APIError) {
      // Map OpenAI errors to our error types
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
            'OpenAI service temporarily unavailable',
            'SERVICE_UNAVAILABLE',
            error.status,
            this.provider,
            true // retryable
          )
        default:
          return new AIServiceError(
            error.message,
            'OPENAI_API_ERROR',
            error.status,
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
    // Convert Zod schema to JSON Schema format
    // This is a simplified implementation
    // For production, use a library like zod-to-json-schema
    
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
          properties[key] = { type: 'array', items: { type: 'string' } }
        } else {
          properties[key] = { type: 'string' }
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
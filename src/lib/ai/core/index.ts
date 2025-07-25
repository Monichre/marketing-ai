/**
 * Core AI Services - Enhanced Abstractions
 * Exports all core AI service abstractions and utilities
 */

// Base abstractions
export {
  type IAIService,
  BaseAIService,
  type BaseAIConfig,
  BaseAIConfigSchema,
  type AIRequest,
  type AIResponse,
  type AITool,
  type AIToolCall,
  AIServiceError,
  AIRateLimitError,
  AIQuotaExceededError,
  AIModelNotFoundError,
} from './base-ai-service'

// Enhanced service implementations
export {
  OpenAIServiceEnhanced,
  type OpenAIConfig,
  OpenAIConfigSchema,
  OPENAI_MODELS,
} from './openai-service-enhanced'

export {
  AnthropicServiceEnhanced,
  type AnthropicConfig,
  AnthropicConfigSchema,
  ANTHROPIC_MODELS,
} from './anthropic-service-enhanced'

// Service factory
export {
  AIServiceFactory,
  type ProviderConfig,
  ProviderConfigSchema,
  createOpenAIService,
  createAnthropicService,
} from './ai-service-factory'

// Re-export specific types
export type { OpenAIModel } from './openai-service-enhanced'
export type { AnthropicModel } from './anthropic-service-enhanced'

// Convenience type exports
export type AIProvider = 'openai' | 'anthropic'
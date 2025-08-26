/**
 * Centralized AI service types for the Marketing AI platform
 * This file consolidates all AI service-related type definitions
 */

// AI Service Configuration
export interface AIServiceConfig {
  provider: 'openai' | 'anthropic';
  apiKey: string;
  model?: string;
  temperature?: number;
  maxTokens?: number;
  timeout?: number;
  maxRetries?: number;
  rateLimitRpm?: number;
  rateLimitTpm?: number;
}

export interface AIMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
  metadata?: Record<string, unknown>;
}

export interface AIToolDefinition {
  name: string;
  description: string;
  parameters: Record<string, unknown>; // JSON Schema
}

export interface AIToolCall {
  id: string;
  name: string;
  arguments: Record<string, unknown>;
}

export interface AIUsageStats {
  promptTokens: number;
  completionTokens: number;
  totalTokens: number;
}

export interface AIResponse {
  content: string;
  usage?: AIUsageStats;
  model: string;
  finishReason: 'stop' | 'length' | 'tool_calls' | 'content_filter';
  toolCalls?: AIToolCall[];
  metadata?: Record<string, unknown>;
}

export interface AIRequest {
  messages: AIMessage[];
  model?: string;
  temperature?: number;
  maxTokens?: number;
  tools?: AIToolDefinition[];
  responseFormat?: 'text' | 'json';
  metadata?: Record<string, unknown>;
}

// Service Status Types
export interface AIServiceStatus {
  provider: string;
  healthy: boolean;
  lastChecked: Date;
  error?: string;
}

export interface AIServiceUsage {
  requestsToday: number;
  tokensUsedToday: number;
  quotaRemaining?: number;
  costEstimate?: number;
}

// Error Types
export type AIErrorCode =
  | 'INVALID_REQUEST'
  | 'INVALID_API_KEY'
  | 'QUOTA_EXCEEDED'
  | 'RATE_LIMIT_EXCEEDED'
  | 'MODEL_NOT_FOUND'
  | 'SERVICE_UNAVAILABLE'
  | 'TIMEOUT'
  | 'UNKNOWN_ERROR';

export interface AIError {
  code: AIErrorCode;
  message: string;
  provider: string;
  retryable: boolean;
  statusCode?: number;
}

// Agent Types
export interface AgentCapabilities {
  canSearch: boolean;
  canScrape: boolean;
  canExtract: boolean;
  canAnalyze: boolean;
  supportedFormats: string[];
  maxTokens: number;
}

export interface AgentContext {
  sessionId: string;
  userId?: string;
  requestId: string;
  metadata?: Record<string, unknown>;
}

export interface AgentResult<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  metadata?: {
    tokensUsed?: number;
    duration?: number;
    model?: string;
    provider?: string;
  };
}

// Configuration Types
export interface AISystemConfig {
  providers: {
    openai?: AIServiceConfig;
    anthropic?: AIServiceConfig;
  };
  defaultProvider: 'openai' | 'anthropic';
  retryPolicy: {
    maxRetries: number;
    backoffMultiplier: number;
    maxBackoffTime: number;
  };
  rateLimiting: {
    enabled: boolean;
    windowSize: number;
    maxRequests: number;
  };
  monitoring: {
    enabled: boolean;
    logLevel: 'error' | 'warn' | 'info' | 'debug';
  };
}
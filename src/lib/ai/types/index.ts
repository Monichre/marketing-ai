export interface CSVRow {
  [key: string]: string;
}

export interface EnrichmentField {
  name: string;
  displayName: string;
  description: string;
  type: 'string' | 'number' | 'boolean' | 'array';
  required: boolean;
}

export interface EnrichmentRequest {
  rows: CSVRow[];
  fields: EnrichmentField[];
  emailColumn: string;
  nameColumn?: string;
  useAgents?: boolean;
  useV2Architecture?: boolean;
}

export interface SearchResult {
  url: string;
  title: string;
  description: string;
  markdown?: string;
  html?: string;
  links?: string[];
  metadata?: {
    title?: string;
    description?: string;
    keywords?: string;
    ogTitle?: string;
    ogDescription?: string;
    ogImage?: string;
    author?: string;
    publishedDate?: string;
    [key: string]: string | undefined;
  };
}

export interface EnrichmentResult {
  field: string;
  value: string | number | boolean | string[];
  confidence: number;
  source?: string;
  sourceContext?: {
    url: string;
    snippet: string;
  }[];
  sourceCount?: number;
  corroboration?: {
    evidence: Array<{
      value: string | number | boolean | string[];
      source_url: string;
      exact_text: string;
      confidence: number;
    }>;
    sources_agree: boolean;
  };
}

export interface RowEnrichmentResult {
  rowIndex: number;
  originalData: CSVRow;
  enrichments: Record<string, EnrichmentResult>;
  status: 'pending' | 'processing' | 'completed' | 'error' | 'skipped';
  currentStep?: 'initializing' | 'searching' | 'scraping' | 'extracting' | 'finalizing';
  stepDetails?: string;
  error?: string;
}

export interface EnrichmentSession {
  id: string;
  totalRows: number;
  processedRows: number;
  results: RowEnrichmentResult[];
  status: 'active' | 'paused' | 'cancelled' | 'completed';
  startedAt: Date;
}

// Enhanced AI Service Types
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

// Extraction Types (Enhanced)
export interface ExtractionContext {
  targetEntity: string;
  entityType: 'company' | 'person' | 'product' | 'other';
  targetDomain?: string;
  instruction?: string;
  validGithubUrls?: string[];
  previousAttempts?: number;
  [key: string]: unknown;
}

export interface SourceContext {
  url: string;
  snippet: string;
  confidence?: number;
  extractedAt?: Date;
}

export interface EvidenceItem {
  value: string | number | boolean | string[];
  source_url: string;
  exact_text: string;
  confidence: number;
}

export interface CorroborationData {
  evidence: EvidenceItem[];
  sources_agree: boolean;
  consensus_confidence: number;
}

// Field-specific Types
export interface CompanyData {
  name?: string;
  industry?: string;
  employeeCount?: number;
  headquarters?: string;
  website?: string;
  foundedYear?: number;
  revenue?: string;
  fundingStage?: string;
  description?: string;
}

export interface PersonData {
  name?: string;
  title?: string;
  company?: string;
  email?: string;
  linkedIn?: string;
  location?: string;
}

export interface TechStackData {
  languages?: string[];
  frameworks?: string[];
  databases?: string[];
  cloud?: string[];
  tools?: string[];
  apis?: string[];
}

// Research Types
export interface ResearchQuery {
  query: string;
  context?: Record<string, string>;
  maxResults?: number;
  scrapeContent?: boolean;
  filters?: {
    dateRange?: string;
    domains?: string[];
    excludeDomains?: string[];
  };
}

export interface ResearchResult {
  query: string;
  results: SearchResult[];
  totalFound: number;
  duration: number;
  provider: string;
}

// Streaming Types
export interface StreamingEvent {
  type: 'start' | 'thinking' | 'tool_call' | 'tool_result' | 'response' | 'error' | 'complete';
  data?: unknown;
  timestamp: Date;
}

export interface StreamingResponse {
  subscribe: (callback: (event: StreamingEvent) => void) => void;
  unsubscribe: () => void;
  abort: () => void;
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
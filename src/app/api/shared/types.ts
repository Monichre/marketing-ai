// Common API types and interfaces

export interface BaseApiResponse {
  success: boolean
  timestamp: string
}

export interface SuccessResponse<TData = any> extends BaseApiResponse {
  success: true
  data: TData
  message?: string
  metadata?: Record<string, any>
}

export interface ErrorResponse extends BaseApiResponse {
  success: false
  error: {
    message: string
    code: string
    details?: any
    metadata?: Record<string, any>
  }
}

export interface PaginatedResponse<TData = any> extends SuccessResponse<TData[]> {
  pagination: {
    page: number
    limit: number
    total: number
    hasNext: boolean
    hasPrev: boolean
    totalPages: number
  }
}

// Authentication types
export interface AuthenticatedUser {
  id: string
  email?: string
  role?: string
  permissions?: string[]
}

export interface RequestContext {
  user?: AuthenticatedUser
  validatedBody?: any
  validatedParams?: any
  validatedQuery?: any
  remainingCredits?: number
  requestId?: string
}

// Agent types
export interface AgentRun {
  id: string
  agentType: string
  status: 'pending' | 'queued' | 'running' | 'completed' | 'failed' | 'cancelled'
  userId: string
  input: any
  output?: any
  error?: string
  priority: 'low' | 'normal' | 'high'
  queueId?: string
  createdAt: Date
  startedAt?: Date
  completedAt?: Date
  metadata?: Record<string, any>
}

export interface AgentRunRequest {
  agentType: string
  input: any
  userId: string
  priority?: 'low' | 'normal' | 'high'
}

export interface AgentRunResponse {
  runId: string
  status: string
  agentType: string
  priority: string
  estimatedStartTime: string
  queuePosition: number
}

// Research types
export interface ResearchQuery {
  query: string
  useWebSearch?: boolean
  maxResults?: number
  streaming?: boolean
}

export interface ResearchEvent {
  type: 'progress' | 'search' | 'scrape' | 'analysis' | 'complete' | 'error'
  stage: string
  data: Record<string, unknown>
  timestamp: string
}

export interface ResearchResult {
  content: string
  sources: Array<{
    url: string
    title: string
    content: string
    relevance: number
  }>
  metadata: {
    tokens?: number
    duration?: number
    searchQueries?: string[]
    pagesAnalyzed?: number
  }
}

// Brand analysis types
export interface BrandAnalysisRequest {
  company: {
    name: string
    website?: string
    description?: string
  }
  prompts?: string[]
  competitors?: string[]
  useWebSearch?: boolean
}

export interface BrandAnalysisResult {
  overallScore: number
  insights: Array<{
    category: string
    score: number
    findings: string[]
    recommendations: string[]
  }>
  competitors: Array<{
    name: string
    url?: string
    strengths: string[]
    weaknesses: string[]
    comparison: string
  }>
  actionItems: string[]
  metadata: {
    analysisDate: string
    creditsUsed: number
    processingTime: number
    sourcesAnalyzed: number
  }
}

// Chatbot types
export interface ChatbotConfig {
  url: string
  limit: number
  includePaths?: string[]
  excludePaths?: string[]
  scrapeOptions?: {
    formats: ('markdown' | 'html')[]
    maxAge?: number
  }
}

export interface ChatbotQuery {
  namespace: string
  query: string
  stream?: boolean
  messages?: Array<{
    role: 'user' | 'assistant' | 'system'
    content: string
  }>
}

export interface ChatbotResponse {
  response: string
  sources?: Array<{
    url: string
    title: string
    content: string
  }>
  metadata: {
    namespace: string
    model: string
    tokens: number
    duration: number
  }
}

// SEO types
export interface SEOAnalysisRequest {
  url: string
  includePageSpeed?: boolean
  includeAccessibility?: boolean
  includeSEO?: boolean
  includeBestPractices?: boolean
}

export interface SEOAnalysisResult {
  url: string
  scores: {
    performance: number
    accessibility: number
    bestPractices: number
    seo: number
    overall: number
  }
  metrics: {
    firstContentfulPaint: number
    largestContentfulPaint: number
    cumulativeLayoutShift: number
    totalBlockingTime: number
  }
  opportunities: Array<{
    category: string
    title: string
    description: string
    impact: 'low' | 'medium' | 'high'
    effort: 'low' | 'medium' | 'high'
  }>
  issues: Array<{
    category: string
    severity: 'error' | 'warning' | 'info'
    title: string
    description: string
    element?: string
  }>
}

// Streaming types
export interface StreamEvent<TData = any> {
  type: string
  data: TData
  timestamp: string
  id?: string
}

export interface StreamingResponse {
  stream: ReadableStream
  headers: Record<string, string>
}

// Credit system types
export interface CreditInfo {
  balance: number
  used: number
  limit: number
  resetDate?: string
}

export interface CreditTransaction {
  id: string
  userId: string
  featureId: string
  amount: number
  type: 'debit' | 'credit'
  description: string
  createdAt: Date
  metadata?: Record<string, any>
}

// Environment and configuration types
export interface RequiredEnvironment {
  ANTHROPIC_API_KEY?: string
  FIRECRAWL_API_KEY?: string
  UPSTASH_SEARCH_REST_URL?: string
  UPSTASH_SEARCH_REST_TOKEN?: string
  AUTUMN_SECRET_KEY?: string
  NEXTAUTH_URL?: string
  QSTASH_TOKEN?: string
  DATABASE_URL?: string
}

// Middleware configuration
export interface MiddlewareConfig {
  requireAuth?: boolean
  validateEnv?: Array<keyof RequiredEnvironment>
  requireCredits?: {
    featureId: string
    amount: number
  }
  bodyValidator?: any // Zod schema
  paramsValidator?: any // Zod schema
  queryValidator?: any // Zod schema
  timeout?: number
  rateLimiting?: {
    requests: number
    window: number // seconds
  }
}

// Error types
export interface ApiErrorDetails {
  code: string
  message: string
  statusCode: number
  timestamp: string
  requestId?: string
  service?: string
  metadata?: Record<string, any>
}

// Utility types
export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'
export type ContentType = 'application/json' | 'text/event-stream' | 'multipart/form-data'
export type Priority = 'low' | 'normal' | 'high'
export type Status = 'pending' | 'processing' | 'completed' | 'failed' | 'cancelled'

// Generic response helpers
export type ApiResponse<TData = any> = SuccessResponse<TData> | ErrorResponse
export type AsyncApiResponse<TData = any> = Promise<ApiResponse<TData>>

// Route handler types
export type RouteHandler<TContext = RequestContext> = (
  req: Request,
  context: TContext
) => Promise<Response>

export type StreamingRouteHandler<TContext = RequestContext> = (
  req: Request,
  context: TContext,
  sendEvent: (event: StreamEvent) => Promise<void>
) => Promise<void>
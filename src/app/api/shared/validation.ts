import { z } from 'zod'
import { NextRequest, NextResponse } from 'next/server'

// Base validation schemas
export const IdSchema = z.string().min(1, 'ID is required')
export const EmailSchema = z.string().email('Invalid email format')
export const UrlSchema = z.string().url('Invalid URL format')
export const PaginationSchema = z.object({
  page: z.coerce.number().min(1).default(1),
  limit: z.coerce.number().min(1).max(100).default(10),
})

// Common validation schemas
export const CreateChatbotSchema = z.object({
  url: UrlSchema,
  limit: z.number().min(1).max(100).default(10),
  includePaths: z.array(z.string()).optional(),
  excludePaths: z.array(z.string()).optional(),
  scrapeOptions: z.object({
    formats: z.array(z.enum(['markdown', 'html'])).default(['markdown', 'html']),
    maxAge: z.number().optional(),
  }).optional(),
})

export const ResearchQuerySchema = z.object({
  query: z.string().min(1, 'Query is required').max(1000, 'Query too long'),
  useWebSearch: z.boolean().default(false),
  maxResults: z.number().min(1).max(50).default(10),
  streaming: z.boolean().default(true),
})

export const BrandAnalysisSchema = z.object({
  company: z.object({
    name: z.string().min(1, 'Company name is required'),
    website: UrlSchema.optional(),
    description: z.string().optional(),
  }),
  prompts: z.array(z.string()).optional(),
  competitors: z.array(z.string()).optional(),
  useWebSearch: z.boolean().default(false),
})

export const AgentRunSchema = z.object({
  agentType: z.string().min(1, 'Agent type is required'),
  input: z.any(),
  userId: z.string().min(1, 'User ID is required'),
  priority: z.enum(['low', 'normal', 'high']).default('normal'),
})

export const QueryChatbotSchema = z.object({
  namespace: z.string().min(1, 'Namespace is required'),
  query: z.string().min(1, 'Query is required'),
  stream: z.boolean().default(false),
  messages: z.array(z.object({
    role: z.enum(['user', 'assistant', 'system']),
    content: z.string(),
  })).optional(),
})

export const ChatbotParamsSchema = z.object({
  chatbotId: z.string().min(1, 'Chatbot ID is required'),
})

export const JobStatusSchema = z.object({
  jobId: z.string().min(1, 'Job ID is required'),
})

// Validation helper
export async function validateRequestBody<T>(
  request: NextRequest,
  schema: z.ZodSchema<T>
): Promise<{ success: true; data: T } | { success: false; error: NextResponse }> {
  try {
    const body = await request.json()
    const validatedData = schema.parse(body)
    return { success: true, data: validatedData }
  } catch (error) {
    if (error instanceof z.ZodError) {
      return {
        success: false,
        error: NextResponse.json(
          { 
            error: 'Validation failed',
            details: error.errors.map(e => ({ field: e.path.join('.'), message: e.message }))
          },
          { status: 400 }
        )
      }
    }
    return {
      success: false,
      error: NextResponse.json(
        { error: 'Invalid request body' },
        { status: 400 }
      )
    }
  }
}

// Query params validation
export function validateQueryParams<T>(
  request: NextRequest,
  schema: z.ZodSchema<T>
): { success: true; data: T } | { success: false; error: NextResponse } {
  try {
    const { searchParams } = new URL(request.url)
    const params = Object.fromEntries(searchParams.entries())
    const validatedData = schema.parse(params)
    return { success: true, data: validatedData }
  } catch (error) {
    if (error instanceof z.ZodError) {
      return {
        success: false,
        error: NextResponse.json(
          { 
            error: 'Invalid query parameters',
            details: error.errors.map(e => ({ field: e.path.join('.'), message: e.message }))
          },
          { status: 400 }
        )
      }
    }
    return {
      success: false,
      error: NextResponse.json(
        { error: 'Invalid query parameters' },
        { status: 400 }
      )
    }
  }
}

// API key validation
export function validateApiKey(request: NextRequest): string | null {
  const apiKey = process.env.FIRECRAWL_API_KEY || request.headers.get('X-Firecrawl-API-Key')
  if (!apiKey) {
    return null
  }
  return apiKey
}

// Environment validation
export function validateEnvironment(): { valid: true } | { valid: false; error: NextResponse } {
  const requiredEnvVars = ['FIRECRAWL_API_KEY', 'UPSTASH_SEARCH_REST_URL', 'UPSTASH_SEARCH_REST_TOKEN']
  const missing = requiredEnvVars.filter(key => !process.env[key])
  
  if (missing.length > 0) {
    return {
      valid: false,
      error: NextResponse.json(
        { 
          error: 'Environment configuration incomplete',
          details: `Missing environment variables: ${missing.join(', ')}`
        },
        { status: 500 }
      )
    }
  }
  
  return { valid: true }
}
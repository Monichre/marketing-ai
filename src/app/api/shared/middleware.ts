import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { auth } from '@/lib/auth'
import { Autumn } from 'autumn-js'
import { 
  errorResponse, 
  unauthorizedResponse, 
  validationErrorResponse,
  withErrorHandling 
} from './responses'

// Types
export interface AuthenticatedRequest extends NextRequest {
  user: { id: string; email?: string }
}

export interface MiddlewareConfig {
  requireAuth?: boolean
  validateEnv?: string[]
  requireCredits?: { featureId: string; amount: number }
  bodyValidator?: z.ZodSchema
  paramsValidator?: z.ZodSchema
  queryValidator?: z.ZodSchema
}

export interface RequestContext {
  user?: { id: string; email?: string }
  validatedBody?: any
  validatedParams?: any
  validatedQuery?: any
  remainingCredits?: number
}

// Enhanced middleware composer
export function createApiHandler<T = any>(
  config: MiddlewareConfig = {}
) {
  return function apiHandler(
    handler: (req: NextRequest, context: RequestContext) => Promise<NextResponse>
  ) {
    return withErrorHandling(async function(req: NextRequest): Promise<NextResponse> {
      const context: RequestContext = {}

      // 1. Environment validation
      if (config.validateEnv?.length) {
        const envValidation = validateEnvironment(config.validateEnv)
        if (!envValidation.valid) {
          return envValidation.error
        }
      }

      // 2. Authentication
      if (config.requireAuth) {
        const authResult = await validateAuthentication(req)
        if (!authResult.success) {
          return authResult.error
        }
        context.user = authResult.user
      }

      // 3. Credit validation and tracking
      if (config.requireCredits && context.user) {
        const creditResult = await validateAndTrackCredits(
          context.user.id,
          config.requireCredits.featureId,
          config.requireCredits.amount
        )
        if (!creditResult.success) {
          return creditResult.error
        }
        context.remainingCredits = creditResult.remainingCredits
      }

      // 4. Request validation
      if (config.bodyValidator) {
        const bodyResult = await validateRequestBody(req, config.bodyValidator)
        if (!bodyResult.success) {
          return bodyResult.error
        }
        context.validatedBody = bodyResult.data
      }

      if (config.paramsValidator) {
        const paramsResult = validateRequestParams(req, config.paramsValidator)
        if (!paramsResult.success) {
          return paramsResult.error
        }
        context.validatedParams = paramsResult.data
      }

      if (config.queryValidator) {
        const queryResult = validateQueryParams(req, config.queryValidator)
        if (!queryResult.success) {
          return queryResult.error
        }
        context.validatedQuery = queryResult.data
      }

      // 5. Execute handler with validated context
      return await handler(req, context)
    })
  }
}

// Authentication helper
async function validateAuthentication(req: NextRequest): Promise<
  | { success: true; user: { id: string; email?: string } }
  | { success: false; error: NextResponse }
> {
  try {
    const sessionResponse = await auth.api.getSession({
      headers: req.headers,
    })

    if (!sessionResponse?.user) {
      return {
        success: false,
        error: unauthorizedResponse('Authentication required')
      }
    }

    return {
      success: true,
      user: {
        id: sessionResponse.user.id,
        email: sessionResponse.user.email
      }
    }
  } catch (error) {
    return {
      success: false,
      error: unauthorizedResponse('Invalid authentication')
    }
  }
}

// Environment validation helper
function validateEnvironment(
  requiredVars: string[]
): { valid: true } | { valid: false; error: NextResponse } {
  const missing = requiredVars.filter(key => !process.env[key])
  
  if (missing.length > 0) {
    return {
      valid: false,
      error: errorResponse(
        `Missing environment variables: ${missing.join(', ')}`,
        500
      )
    }
  }
  
  return { valid: true }
}

// Credits validation and tracking
async function validateAndTrackCredits(
  userId: string,
  featureId: string,
  amount: number
): Promise<
  | { success: true; remainingCredits: number }
  | { success: false; error: NextResponse }
> {
  const autumn = new Autumn({
    apiKey: process.env.AUTUMN_SECRET_KEY!,
  })

  try {
    // Check available credits
    const access = await autumn.check({
      customer_id: userId,
      feature_id: featureId,
    })

    if (!access.data?.allowed || (access.data?.balance && access.data.balance < amount)) {
      return {
        success: false,
        error: errorResponse(
          `Insufficient credits. Required: ${amount}, Available: ${access.data?.balance || 0}`,
          402
        )
      }
    }

    // Track usage
    await autumn.track({
      customer_id: userId,
      feature_id: featureId,
      count: amount,
    })

    // Get remaining credits
    const updatedAccess = await autumn.check({
      customer_id: userId,
      feature_id: featureId,
    })

    return {
      success: true,
      remainingCredits: updatedAccess.data?.balance || 0
    }
  } catch (error) {
    console.error('Credits validation error:', error)
    return {
      success: false,
      error: errorResponse('Unable to process credits', 500)
    }
  }
}

// Enhanced request validation
async function validateRequestBody<T>(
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
        error: validationErrorResponse(
          'Request validation failed',
          error.errors.map(e => ({ 
            field: e.path.join('.'), 
            message: e.message 
          }))
        )
      }
    }
    return {
      success: false,
      error: errorResponse('Invalid request body', 400)
    }
  }
}

function validateRequestParams<T>(
  request: NextRequest,
  schema: z.ZodSchema<T>
): { success: true; data: T } | { success: false; error: NextResponse } {
  try {
    // Extract params from URL pathname
    const { searchParams } = new URL(request.url)
    const params = Object.fromEntries(searchParams.entries())
    const validatedData = schema.parse(params)
    return { success: true, data: validatedData }
  } catch (error) {
    if (error instanceof z.ZodError) {
      return {
        success: false,
        error: validationErrorResponse(
          'Parameter validation failed',
          error.errors.map(e => ({ 
            field: e.path.join('.'), 
            message: e.message 
          }))
        )
      }
    }
    return {
      success: false,
      error: errorResponse('Invalid parameters', 400)
    }
  }
}

function validateQueryParams<T>(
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
        error: validationErrorResponse(
          'Query parameter validation failed',
          error.errors.map(e => ({ 
            field: e.path.join('.'), 
            message: e.message 
          }))
        )
      }
    }
    return {
      success: false,
      error: errorResponse('Invalid query parameters', 400)
    }
  }
}

// Streaming response helper with error handling
export function createStreamingHandler(
  config: MiddlewareConfig = {}
) {
  return function streamingHandler(
    handler: (
      req: NextRequest, 
      context: RequestContext,
      sendEvent: (event: any) => Promise<void>
    ) => Promise<void>
  ) {
    return async function(req: NextRequest): Promise<Response> {
      const context: RequestContext = {}

      try {
        if (config.requireAuth) {
          const authResult = await validateAuthentication(req)
          if (!authResult.success) {
            return new Response(
              JSON.stringify({ error: 'Authentication required' }),
              { status: 401, headers: { 'Content-Type': 'application/json' } }
            )
          }
          context.user = authResult.user
        }

        if (config.validateEnv?.length) {
          const envValidation = validateEnvironment(config.validateEnv)
          if (!envValidation.valid) {
            return new Response(
              JSON.stringify({ error: 'Environment configuration incomplete' }),
              { status: 500, headers: { 'Content-Type': 'application/json' } }
            )
          }
        }

        if (config.bodyValidator) {
          const bodyResult = await validateRequestBody(req, config.bodyValidator)
          if (!bodyResult.success) {
            return new Response(
              JSON.stringify({ error: 'Request validation failed' }),
              { status: 400, headers: { 'Content-Type': 'application/json' } }
            )
          }
          context.validatedBody = bodyResult.data
        }

        const encoder = new TextEncoder()
        const stream = new TransformStream()
        const writer = stream.writable.getWriter()

        const sendEvent = async (event: any) => {
          const data = `data: ${JSON.stringify(event)}\n\n`
          await writer.write(encoder.encode(data))
        }

        ;(async () => {
          try {
            await handler(req, context, sendEvent)
          } catch (error) {
            console.error('Streaming handler error:', error)
            await sendEvent({
              type: 'error',
              data: { message: error instanceof Error ? error.message : 'Unknown error' },
              timestamp: new Date().toISOString()
            })
          } finally {
            await writer.close()
          }
        })()

        return new Response(stream.readable, {
          headers: {
            'Content-Type': 'text/event-stream',
            'Cache-Control': 'no-cache',
            'Connection': 'keep-alive',
          },
        })
      } catch (error) {
        console.error('Streaming setup error:', error)
        return new Response(
          JSON.stringify({ error: 'Internal server error' }),
          { status: 500, headers: { 'Content-Type': 'application/json' } }
        )
      }
    }
  }
}

export function unauthorizedResponse(message = 'Unauthorized') {
  return NextResponse.json({ error: message }, { status: 401 });
}

export function validationErrorResponse(message = 'Validation failed', details?: any) {
  return NextResponse.json({ error: message, details }, { status: 400 });
}
import { NextResponse } from 'next/server'

// Standard response types
export interface ApiResponse<T = any> {
  success: boolean
  data?: T
  error?: string
  message?: string
  timestamp: string
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  pagination: {
    page: number
    limit: number
    total: number
    hasNext: boolean
    hasPrev: boolean
  }
}

export interface StreamingResponse {
  success: boolean
  stream: ReadableStream
  headers: Record<string, string>
}

// Success response builders
export function successResponse<T>(data: T, message?: string): NextResponse {
  return NextResponse.json({
    success: true,
    data,
    message,
    timestamp: new Date().toISOString(),
  })
}

export function createdResponse<T>(data: T, message?: string): NextResponse {
  return NextResponse.json({
    success: true,
    data,
    message: message || 'Resource created successfully',
    timestamp: new Date().toISOString(),
  }, { status: 201 })
}

export function paginatedResponse<T>(
  data: T[],
  pagination: PaginatedResponse<T>['pagination'],
  message?: string
): NextResponse {
  return NextResponse.json({
    success: true,
    data,
    pagination,
    message,
    timestamp: new Date().toISOString(),
  })
}

// Error response builders
export function errorResponse(
  error: string,
  status: number = 500,
  details?: any
): NextResponse {
  return NextResponse.json({
    success: false,
    error,
    details,
    timestamp: new Date().toISOString(),
  }, { status })
}

export function validationErrorResponse(
  message: string,
  details: Array<{ field: string; message: string }>
): NextResponse {
  return NextResponse.json({
    success: false,
    error: message,
    details,
    timestamp: new Date().toISOString(),
  }, { status: 400 })
}

export function unauthorizedResponse(message?: string): NextResponse {
  return NextResponse.json({
    success: false,
    error: message || 'Unauthorized',
    timestamp: new Date().toISOString(),
  }, { status: 401 })
}

export function forbiddenResponse(message?: string): NextResponse {
  return NextResponse.json({
    success: false,
    error: message || 'Forbidden',
    timestamp: new Date().toISOString(),
  }, { status: 403 })
}

export function notFoundResponse(message?: string): NextResponse {
  return NextResponse.json({
    success: false,
    error: message || 'Resource not found',
    timestamp: new Date().toISOString(),
  }, { status: 404 })
}

export function conflictResponse(message?: string): NextResponse {
  return NextResponse.json({
    success: false,
    error: message || 'Conflict',
    timestamp: new Date().toISOString(),
  }, { status: 409 })
}

// Streaming response helper
export function streamingResponse(
  stream: ReadableStream,
  headers: Record<string, string> = {}
): Response {
  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      'Connection': 'keep-alive',
      ...headers,
    },
  })
}

// Enhanced error classes
export class ApiError extends Error {
  constructor(public message: string, public statusCode: number = 500, public code?: string) {
    super(message)
    this.name = 'ApiError'
  }
}

export class ValidationError extends ApiError {
  constructor(message: string, public details?: Array<{ field: string; message: string }>) {
    super(message, 400, 'VALIDATION_ERROR')
    this.name = 'ValidationError'
  }
}

export class AuthenticationError extends ApiError {
  constructor(message: string = 'Authentication required') {
    super(message, 401, 'AUTHENTICATION_ERROR')
    this.name = 'AuthenticationError'
  }
}

export class AuthorizationError extends ApiError {
  constructor(message: string = 'Insufficient permissions') {
    super(message, 403, 'AUTHORIZATION_ERROR')
    this.name = 'AuthorizationError'
  }
}

export class NotFoundError extends ApiError {
  constructor(message: string = 'Resource not found') {
    super(message, 404, 'NOT_FOUND_ERROR')
    this.name = 'NotFoundError'
  }
}

export class RateLimitError extends ApiError {
  constructor(message: string = 'Rate limit exceeded') {
    super(message, 429, 'RATE_LIMIT_ERROR')
    this.name = 'RateLimitError'
  }
}

export class ExternalServiceError extends ApiError {
  constructor(message: string, public service?: string) {
    super(message, 502, 'EXTERNAL_SERVICE_ERROR')
    this.name = 'ExternalServiceError'
  }
}

// Error handling wrapper with enhanced error detection
export function withErrorHandling<T extends any[]>(
  handler: (...args: T) => Promise<NextResponse>
) {
  return async (...args: T): Promise<NextResponse> => {
    try {
      return await handler(...args)
    } catch (error) {
      console.error('API Error:', error)
      
      // Handle custom error types
      if (error instanceof ValidationError) {
        return validationErrorResponse(error.message, error.details || [])
      }
      if (error instanceof AuthenticationError) {
        return unauthorizedResponse(error.message)
      }
      if (error instanceof AuthorizationError) {
        return forbiddenResponse(error.message)
      }
      if (error instanceof NotFoundError) {
        return notFoundResponse(error.message)
      }
      if (error instanceof RateLimitError) {
        return errorResponse(error.message, 429)
      }
      if (error instanceof ExternalServiceError) {
        return errorResponse(`External service error: ${error.message}`, 502)
      }
      if (error instanceof ApiError) {
        return errorResponse(error.message, error.statusCode)
      }
      
      // Handle generic error types
      if (error instanceof Error) {
        if (error.message.includes('401') || error.message.includes('Unauthorized')) {
          return unauthorizedResponse('API authentication failed')
        }
        if (error.message.includes('403') || error.message.includes('Forbidden')) {
          return forbiddenResponse('Access denied')
        }
        if (error.message.includes('404') || error.message.includes('Not Found')) {
          return notFoundResponse('Resource not found')
        }
        if (error.message.includes('rate limit')) {
          return errorResponse('Rate limit exceeded', 429)
        }
        
        return errorResponse(error.message, 500)
      }
      
      return errorResponse('An unexpected error occurred', 500)
    }
  }
}

// Enhanced response builders with consistent metadata
export function enhancedSuccessResponse<T>(data: T, message?: string, metadata?: Record<string, any>): NextResponse {
  return NextResponse.json({
    success: true,
    data,
    message,
    metadata,
    timestamp: new Date().toISOString(),
  })
}

export function enhancedErrorResponse(
  error: string,
  status: number = 500,
  code?: string,
  details?: any,
  metadata?: Record<string, any>
): NextResponse {
  return NextResponse.json({
    success: false,
    error: {
      message: error,
      code: code || `HTTP_${status}`,
      details,
      metadata,
    },
    timestamp: new Date().toISOString(),
  }, { status })
}
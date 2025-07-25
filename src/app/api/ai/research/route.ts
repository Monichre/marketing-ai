import { NextRequest } from 'next/server'
import { performResearchWithStreaming } from '@/lib/ai/agent-architecture/agents/open-researcher-agent'
import { createStreamingHandler } from '../../shared/middleware'
import { ResearchQuerySchema } from '../../shared/validation'
import { ExternalServiceError } from '../../shared/responses'

// Enhanced type definition for research events
interface ResearchEvent {
  type: 'progress' | 'search' | 'scrape' | 'analysis' | 'complete' | 'error'
  stage: string
  data: Record<string, unknown>
  timestamp: string
}

export const runtime = 'nodejs'
export const maxDuration = 300

export const POST = createStreamingHandler({
  validateEnv: ['ANTHROPIC_API_KEY', 'FIRECRAWL_API_KEY'],
  bodyValidator: ResearchQuerySchema,
})(async (req: NextRequest, context, sendEvent) => {
  const { query, useWebSearch, maxResults, streaming } = context.validatedBody

  // Get API keys with fallback to headers
  const firecrawlApiKey = req.headers.get('X-Firecrawl-API-Key') || process.env.FIRECRAWL_API_KEY!
  
  // Set API key for agent to use
  process.env.FIRECRAWL_API_KEY = firecrawlApiKey

  try {
    // Send initial progress event
    await sendEvent({
      type: 'progress',
      stage: 'initializing',
      data: { 
        query, 
        useWebSearch, 
        maxResults,
        message: 'Starting research process...' 
      },
      timestamp: new Date().toISOString()
    })

    // Perform research with enhanced event handling
    const finalResponse = await performResearchWithStreaming(
      query, 
      async (event: any) => {
        // Enhance event with consistent structure
        const enhancedEvent: ResearchEvent = {
          type: event.type || 'progress',
          stage: event.stage || 'processing',
          data: {
            ...event,
            query: event.query || query,
          },
          timestamp: new Date().toISOString()
        }

        await sendEvent(enhancedEvent)
      }, 
      firecrawlApiKey,
      { useWebSearch, maxResults }
    )

    // Send final success event
    if (finalResponse) {
      await sendEvent({
        type: 'complete',
        stage: 'finalizing',
        data: { 
          content: finalResponse,
          tokensUsed: finalResponse.metadata?.tokens || 0,
          duration: Date.now() - new Date().getTime()
        },
        timestamp: new Date().toISOString()
      })
    }

    // Send completion signal
    await sendEvent({
      type: 'complete',
      stage: 'done',
      data: { status: 'success' },
      timestamp: new Date().toISOString()
    })

  } catch (error) {
    console.error('Research process error:', error)
    
    // Enhanced error categorization
    let errorType = 'internal_error'
    let userMessage = 'An unexpected error occurred during research'
    
    if (error instanceof Error) {
      const errorMessage = error.message.toLowerCase()
      
      if (errorMessage.includes('model') || errorMessage.includes('anthropic')) {
        errorType = 'model_error'
        userMessage = 'AI model is temporarily unavailable. This may be due to regional restrictions or API limits.'
      } else if (errorMessage.includes('beta') || errorMessage.includes('thinking')) {
        errorType = 'feature_error'
        userMessage = 'Advanced thinking features are not enabled for your API key. Contact support for access.'
      } else if (errorMessage.includes('auth') || errorMessage.includes('401')) {
        errorType = 'auth_error'
        userMessage = 'Invalid API credentials. Please check your environment configuration.'
      } else if (errorMessage.includes('rate limit') || errorMessage.includes('429')) {
        errorType = 'rate_limit_error'
        userMessage = 'Rate limit exceeded. Please wait before making another request.'
      } else if (errorMessage.includes('timeout')) {
        errorType = 'timeout_error'
        userMessage = 'Research timed out. Please try with a more specific query.'
      }
    }

    // Send structured error event
    await sendEvent({
      type: 'error',
      stage: 'error',
      data: {
        errorType,
        message: userMessage,
        originalError: error instanceof Error ? error.message : 'Unknown error',
        timestamp: new Date().toISOString(),
        // Include error details in development
        ...(process.env.NODE_ENV === 'development' && {
          stack: error instanceof Error ? error.stack : undefined,
          details: error
        })
      },
      timestamp: new Date().toISOString()
    })

    throw new ExternalServiceError(userMessage, 'research-agent')
  }
})
import { CreateChatbotRequest, QueryChatbotRequest, Chatbot, CrawlProgress } from './types'
import { getFirecrawlAPIKey, getOpenAIAPIKey } from './utils'

export const api = {
  async createChatbot( request: CreateChatbotRequest ): Promise<{ jobId: string; chatbot: Chatbot }> {
    const response = await fetch( '/api/ai/firestarter/chatbots', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Firecrawl-API-Key': process.env.FIRECRAWL_API_KEY || '',
        'X-OpenAI-API-Key': process.env.OPENAI_API_KEY || '',
      },
      body: JSON.stringify( request ),
    } )

    if ( !response.ok ) {
      const error = await response.json()
      throw new Error( error.error || 'Failed to create chatbot' )
    }

    const result = await response.json()
    return result.data
  },

  async checkStatus( jobId: string ): Promise<CrawlProgress & { chatbot?: Chatbot }> {
    const response = await fetch( `/api/ai/firestarter/jobs/${jobId}/status`, {
      headers: {
        'X-Firecrawl-API-Key': process.env.FIRECRAWL_API_KEY || '',
      },
    } )

    if ( !response.ok ) {
      const error = await response.json()
      throw new Error( error.error || 'Failed to check status' )
    }

    const result = await response.json()
    return result.data
  },

  async queryChatbot( request: QueryChatbotRequest ): Promise<Response> {
    // For backward compatibility, use namespace as chatbot ID if available
    const chatbotId = request.namespace || request.chatbotId
    if ( !chatbotId ) {
      throw new Error( 'Chatbot ID or namespace is required' )
    }

    // Normalize the request to match new API format
    const normalizedRequest = {
      namespace: request.namespace || chatbotId,
      query: request.query || request.question || '',
      stream: request.stream || false,
      temperature: request.temperature,
      maxTokens: request.maxTokens,
    }

    const response = await fetch( `/api/ai/firestarter/chatbots/${chatbotId}/query`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-OpenAI-API-Key': getOpenAIAPIKey(),
      },
      body: JSON.stringify( normalizedRequest ),
    } )

    if ( !response.ok && !request.stream ) {
      const error = await response.json()
      throw new Error( error.error || 'Failed to query chatbot' )
    }

    return response
  },

  async listChatbots(): Promise<Chatbot[]> {
    const response = await fetch( '/api/ai/firestarter/chatbots' )

    if ( !response.ok ) {
      const error = await response.json()
      throw new Error( error.error || 'Failed to list chatbots' )
    }

    const result = await response.json()
    return result.data.chatbots
  },

  async deleteChatbot( id: string ): Promise<boolean> {
    const response = await fetch( `/api/ai/firestarter/chatbots/${id}`, {
      method: 'DELETE',
    } )

    if ( !response.ok ) {
      const error = await response.json()
      throw new Error( error.error || 'Failed to delete chatbot' )
    }

    const result = await response.json()
    return result.success
  },

  // Helper function to handle streaming responses
  async *streamResponse( response: Response ): AsyncGenerator<string, void, unknown> {
    if ( !response.body ) throw new Error( 'No response body' )

    const reader = response.body.getReader()
    const decoder = new TextDecoder()

    try {
      while ( true ) {
        const { done, value } = await reader.read()
        if ( done ) break

        const chunk = decoder.decode( value )
        const lines = chunk.split( '\n' )

        for ( const line of lines ) {
          if ( line.startsWith( 'data: ' ) ) {
            const data = line.slice( 6 )
            if ( data === '[DONE]' ) return

            try {
              const parsed = JSON.parse( data )
              if ( parsed.choices?.[0]?.delta?.content ) {
                yield parsed.choices[0].delta.content
              }
            } catch {
              // Skip invalid JSON
            }
          }
        }
      }
    } finally {
      reader.releaseLock()
    }
  },
} 
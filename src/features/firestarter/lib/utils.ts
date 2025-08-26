import { nanoid } from 'nanoid'
import { FIRESTARTER_CONFIG } from '../config'

export function generateId(): string {
  return nanoid( 10 )
}

export function generateNamespace( url: string ): string {
  const domain = extractDomain( url )
  const timestamp = Date.now()
  return `${domain.replace( /\./g, '-' )}-${timestamp}`
}

export function extractDomain( url: string ): string {
  try {
    const urlObj = new URL( url )
    return urlObj.hostname.replace( 'www.', '' )
  } catch {
    return 'unknown'
  }
}

export function isValidURL( url: string ): boolean {
  try {
    const urlObj = new URL( url )
    return ['http:', 'https:'].includes( urlObj.protocol )
  } catch {
    return false
  }
}

export function generatePageId( url: string ): string {
  return Buffer.from( url ).toString( 'base64' ).replace( /[^a-zA-Z0-9]/g, '' ).substring( 0, 20 )
}

export function formatTimestamp( date: string | Date ): string {
  const d = typeof date === 'string' ? new Date( date ) : date
  return new Intl.DateTimeFormat( 'en-US', {
    hour: 'numeric',
    minute: 'numeric',
    hour12: true,
  } ).format( d )
}

export function truncateText( text: string, maxLength: number ): string {
  if ( text.length <= maxLength ) return text
  return text.substring( 0, maxLength - 3 ) + '...'
}

export function getFirecrawlAPIKey( request?: Request ): string {
  // Check header first (for client-side requests)
  if ( request ) {
    const headerKey = request.headers.get( 'X-Firecrawl-API-Key' ) || process.env.FIRECRAWL_API_KEY
    if ( headerKey ) return headerKey
  }

  // Check environment variable
  if ( process.env.FIRECRAWL_API_KEY ) {
    return process.env.FIRECRAWL_API_KEY
  }

  // Check localStorage (client-side only)
  if ( typeof window !== 'undefined' ) {
    const savedKey = localStorage.getItem( 'firecrawl_api_key' )
    if ( savedKey ) return savedKey
  }

  throw new Error( 'Firecrawl API key not found' )
}

export function getOpenAIAPIKey( request?: Request ): string {
  // Check header first (for client-side requests)
  if ( request ) {
    const headerKey = request.headers.get( 'X-OpenAI-API-Key' ) || process.env.OPENAI_API_KEY
    if ( headerKey ) return headerKey
  }

  // Check environment variable
  if ( process.env.OPENAI_API_KEY ) {
    return process.env.OPENAI_API_KEY
  }

  // Check localStorage (client-side only)
  if ( typeof window !== 'undefined' ) {
    const savedKey = localStorage.getItem( 'openai_api_key' )
    if ( savedKey ) return savedKey
  }

  throw new Error( 'OpenAI API key not found' )
}

export function parseStreamResponse( data: string ): any {
  try {
    // Handle Server-Sent Events format
    if ( data.startsWith( 'data: ' ) ) {
      const jsonStr = data.slice( 6 )
      if ( jsonStr === '[DONE]' ) return null
      return JSON.parse( jsonStr )
    }
    return JSON.parse( data )
  } catch {
    return null
  }
}

export function createStreamResponse( content: string ): string {
  return `data: ${JSON.stringify( { content } )}\n\n`
}

export function handleAPIError( error: any ): Response {
  console.error( 'API Error:', error )

  const status = error.status || 500
  const message = error.message || 'Internal server error'

  return new Response(
    JSON.stringify( { error: message } ),
    {
      status,
      headers: { 'Content-Type': 'application/json' }
    }
  )
} 
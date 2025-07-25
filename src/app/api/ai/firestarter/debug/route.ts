import { NextRequest, NextResponse } from 'next/server'

// DEPRECATED: Redirect to new consolidated endpoint
export async function GET(request: NextRequest) {
  console.warn('DEPRECATED: /api/ai/extract/firestarter/debug is deprecated. Use /api/v1/firestarter/debug instead.')
  
  const { searchParams } = new URL(request.url)
  const namespace = searchParams.get('namespace')
  
  // Build new URL with query parameters
  const newUrl = new URL('/api/v1/firestarter/debug', request.url)
  if (namespace) {
    newUrl.searchParams.set('namespace', namespace)
  }
  
  // Forward to new endpoint
  const response = await fetch(newUrl, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      'X-Firecrawl-API-Key': request.headers.get('X-Firecrawl-API-Key') || '',
    },
  })
  
  const data = await response.json()
  
  // Transform response to match old format if needed
  if (data.success && data.data) {
    return NextResponse.json({
      success: true,
      namespace: data.data.namespace,
      results: data.data.results,
      upstashUrl: data.data.upstashUrl,
      upstashToken: data.data.upstashToken
    })
  }
  
  return NextResponse.json(data, { status: response.status })
}
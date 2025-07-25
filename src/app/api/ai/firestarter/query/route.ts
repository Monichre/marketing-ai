import { NextRequest, NextResponse } from 'next/server'

// DEPRECATED: Redirect to new consolidated endpoint
export async function POST(request: NextRequest) {
  console.warn('DEPRECATED: /api/ai/extract/firestarter/query is deprecated. Use /api/v1/firestarter/chatbots/{id}/query instead.')
  
  const body = await request.json()
  
  // For backward compatibility, we need to find the chatbot by namespace
  // This is a simplified approach - in production, you'd maintain a mapping
  const namespace = body.namespace
  if (!namespace) {
    return NextResponse.json(
      { error: 'Namespace is required for legacy endpoint' },
      { status: 400 }
    )
  }
  
  // For now, use namespace as chatbot ID (this should be improved with proper mapping)
  const chatbotId = namespace
  
  // Forward to new endpoint
  const response = await fetch(new URL(`/api/v1/firestarter/chatbots/${chatbotId}/query`, request.url), {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Firecrawl-API-Key': request.headers.get('X-Firecrawl-API-Key') || '',
    },
    body: JSON.stringify(body),
  })
  
  if (response.ok) {
    // Handle streaming response
    if (response.headers.get('Content-Type')?.includes('text/event-stream')) {
      return new Response(response.body, {
        headers: {
          'Content-Type': 'text/event-stream',
          'Cache-Control': 'no-cache',
          'Connection': 'keep-alive',
        },
      })
    }
    
    // Handle regular response
    const data = await response.json()
    return NextResponse.json(data)
  }
  
  const errorData = await response.json()
  return NextResponse.json(errorData, { status: response.status })
}
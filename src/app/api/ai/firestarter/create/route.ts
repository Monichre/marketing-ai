import { NextRequest, NextResponse } from 'next/server'

// DEPRECATED: Redirect to new consolidated endpoint
export async function POST(request: NextRequest) {
  console.warn('DEPRECATED: /api/ai/extract/firestarter/create is deprecated. Use /api/v1/firestarter/chatbots instead.')
  
  const body = await request.json()
  
  // Forward to new endpoint
  const response = await fetch(new URL('/api/v1/firestarter/chatbots', request.url), {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Firecrawl-API-Key': request.headers.get('X-Firecrawl-API-Key') || '',
    },
    body: JSON.stringify(body),
  })
  
  const data = await response.json()
  
  // Transform response to match old format for backward compatibility
  if (data.success && data.data) {
    return NextResponse.json({
      success: true,
      namespace: data.data.chatbot.namespace,
      crawlId: data.data.jobId,
      message: 'Crawl completed successfully',
      details: {
        url: data.data.chatbot.url,
        pagesLimit: body.limit || 10,
        pagesCrawled: 0, // Will be updated when job completes
        formats: ['markdown', 'html']
      },
      data: [] // Will be populated when crawl completes
    })
  }
  
  return NextResponse.json(data, { status: response.status })
}
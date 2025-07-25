import { NextRequest } from 'next/server'
import { FirestarterService } from '@/lib/ai/services/firestarter.service'
import { validateRequestBody, validateApiKey, validateEnvironment, QueryChatbotSchema, ChatbotParamsSchema } from '@/app/api/shared/validation'
import { successResponse, errorResponse, streamingResponse, withErrorHandling } from '@/src/app/api/shared/responses'

// POST /api/v1/firestarter/chatbots/[id]/query - Query chatbot
export const POST = withErrorHandling(async (request: NextRequest, { params }: { params: { id: string } }) => {
  // Validate environment
  const envCheck = validateEnvironment()
  if (!envCheck.valid) {
    return envCheck.error
  }

  // Validate API key
  const apiKey = validateApiKey(request)
  if (!apiKey) {
    return errorResponse('Firecrawl API key is required', 401)
  }

  // Validate parameters
  const paramsValidation = ChatbotParamsSchema.safeParse({ chatbotId: params.id })
  if (!paramsValidation.success) {
    return errorResponse('Invalid chatbot ID', 400)
  }

  // Get chatbot to find namespace
  const service = new FirestarterService(apiKey)
  const chatbot = await service.getChatbot(paramsValidation.data.chatbotId)
  if (!chatbot) {
    return errorResponse('Chatbot not found', 404)
  }

  // Validate request body
  const validation = await validateRequestBody(request, QueryChatbotSchema)
  if (!validation.success) {
    return validation.error
  }

  // Override namespace with chatbot's namespace
  const queryInput = {
    ...validation.data,
    namespace: chatbot.namespace
  }

  // Check if chatbot is ready
  if (chatbot.status !== 'ready') {
    return errorResponse(
      `Chatbot is not ready. Current status: ${chatbot.status}`,
      400
    )
  }

  // Query chatbot
  const result = await service.queryChatbot(queryInput)

  // Handle streaming response
  if (result instanceof ReadableStream) {
    return streamingResponse(result)
  }

  // Handle regular response
  return successResponse(result, 'Query processed successfully')
})
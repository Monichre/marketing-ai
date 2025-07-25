import { NextRequest } from 'next/server'
import { FirestarterService } from '@/lib/ai/services/firestarter.service'
import { validateApiKey, validateEnvironment, ChatbotParamsSchema } from '@/app/api/shared/validation'
import { successResponse, notFoundResponse, errorResponse, withErrorHandling } from '@/src/app/api/shared/responses'

// GET /api/v1/firestarter/chatbots/[id] - Get specific chatbot
export const GET = withErrorHandling(async (request: NextRequest, { params }: { params: { id: string } }) => {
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
  const validation = ChatbotParamsSchema.safeParse({ chatbotId: params.id })
  if (!validation.success) {
    return errorResponse('Invalid chatbot ID', 400)
  }

  // Create service instance
  const service = new FirestarterService(apiKey)

  // Get chatbot
  const chatbot = await service.getChatbot(validation.data.chatbotId)
  if (!chatbot) {
    return notFoundResponse('Chatbot not found')
  }

  return successResponse(chatbot, 'Chatbot retrieved successfully')
})

// DELETE /api/v1/firestarter/chatbots/[id] - Delete chatbot
export const DELETE = withErrorHandling(async (request: NextRequest, { params }: { params: { id: string } }) => {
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
  const validation = ChatbotParamsSchema.safeParse({ chatbotId: params.id })
  if (!validation.success) {
    return errorResponse('Invalid chatbot ID', 400)
  }

  // Create service instance
  const service = new FirestarterService(apiKey)

  // Delete chatbot
  const success = await service.deleteChatbot(validation.data.chatbotId)
  if (!success) {
    return notFoundResponse('Chatbot not found')
  }

  return successResponse(
    { chatbotId: validation.data.chatbotId },
    'Chatbot deleted successfully'
  )
})
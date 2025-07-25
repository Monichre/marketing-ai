import { NextRequest } from 'next/server'
import { FirestarterService } from '@/lib/ai/services/firestarter.service'
import { validateRequestBody, validateApiKey, validateEnvironment, CreateChatbotSchema } from '@/app/api/shared/validation'
import { successResponse, createdResponse, errorResponse, withErrorHandling } from '@/src/app/api/shared/responses'

// POST /api/v1/firestarter/chatbots - Create new chatbot
export const POST = withErrorHandling(async (request: NextRequest) => {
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

  // Validate request body
  const validation = await validateRequestBody(request, CreateChatbotSchema)
  if (!validation.success) {
    return validation.error
  }

  // Create service instance
  const service = new FirestarterService(apiKey)

  // Create chatbot
  const result = await service.createChatbot(validation.data)

  return createdResponse(result, 'Chatbot creation started successfully')
})

// GET /api/v1/firestarter/chatbots - List all chatbots
export const GET = withErrorHandling(async (request: NextRequest) => {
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

  // Create service instance
  const service = new FirestarterService(apiKey)

  // List chatbots
  const chatbots = await service.listChatbots()

  return successResponse({ chatbots }, 'Chatbots retrieved successfully')
})
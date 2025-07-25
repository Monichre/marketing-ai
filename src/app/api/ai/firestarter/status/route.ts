import { NextRequest } from 'next/server'
import { FirestarterService } from '@/lib/ai/services/firestarter.service'
import { validateApiKey, validateEnvironment, JobStatusSchema } from '@/app/api/shared/validation'
import { successResponse, notFoundResponse, errorResponse, withErrorHandling } from '@/src/app/api/shared/responses'

// GET /api/v1/firestarter/jobs/[id]/status - Get job status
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
  const validation = JobStatusSchema.safeParse({ jobId: params.id })
  if (!validation.success) {
    return errorResponse('Invalid job ID', 400)
  }

  // Create service instance
  const service = new FirestarterService(apiKey)

  // Get job status
  const job = await service.getJobStatus(validation.data.jobId)
  if (!job) {
    return notFoundResponse('Job not found')
  }

  return successResponse(job, 'Job status retrieved successfully')
})
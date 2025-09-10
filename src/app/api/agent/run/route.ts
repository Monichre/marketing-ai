import { NextRequest } from 'next/server'
import { qstash } from '@/lib/queue/qstash'
import { prisma } from '@/lib/db/client'
import { createApiHandler } from '../../shared/middleware'
import { AgentRunSchema } from '../../shared/validation'
import { 
  successResponse, 
  ValidationError, 
  ExternalServiceError 
} from '../../shared/responses'

export const runtime = 'nodejs'

export const POST = createApiHandler({
  validateEnv: ['NEXTAUTH_URL', 'QSTASH_TOKEN'],
  bodyValidator: AgentRunSchema,
})(async (req: NextRequest, context) => {
  const { agentType, input, userId, priority } = context.validatedBody

  try {
    // Create AgentRun record with enhanced data
    const run = await prisma.agentRun.create({
      data: {
        agentType,
        status: 'pending',
        userId,
        input,
        priority,
        createdAt: new Date(),
        metadata: {
          userAgent: req.headers.get('user-agent'),
          ip: req.headers.get('x-forwarded-for') || req.headers.get('x-real-ip'),
          source: 'api'
        }
      },
    })

    // Build worker URL with better environment handling
    const baseUrl = process.env.NEXTAUTH_URL || 
      (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : null)
    
    if (!baseUrl) {
      throw new ValidationError('Unable to determine worker URL. Check environment configuration.')
    }

    const workerUrl = `${baseUrl}/api/agent/worker`

    try {
      // Enqueue job to QStash with enhanced configuration
      const qstashResult = await qstash.publish({
        url: workerUrl,
        body: {
          runId: run.id,
          agentType,
          input,
          userId,
          priority,
          enqueuedAt: new Date().toISOString(),
        },
        delay: priority === 'high' ? 0 : (priority === 'low' ? 30 : 10), // Priority-based delay
        retries: 3,
        headers: {
          'Content-Type': 'application/json',
          'X-Agent-Type': agentType,
          'X-Priority': priority,
        },
      })

      // Update run record with queue information
      await prisma.agentRun.update({
        where: { id: run.id },
        data: {
          queueId: qstashResult.messageId,
          status: 'queued',
          metadata: {
            ...run.metadata,
            queuedAt: new Date().toISOString(),
            workerUrl,
          }
        }
      })

      return successResponse(
        {
          runId: run.id,
          status: 'queued',
          agentType,
          priority,
          estimatedStartTime: new Date(Date.now() + (priority === 'high' ? 0 : priority === 'low' ? 30000 : 10000)).toISOString(),
          queuePosition: await getQueuePosition(agentType, priority),
        },
        'Agent run queued successfully'
      )

    } catch (queueError) {
      console.error('Failed to enqueue agent run:', queueError)
      
      // Update run status to failed
      await prisma.agentRun.update({
        where: { id: run.id },
        data: { 
          status: 'failed',
          error: 'Failed to enqueue job',
          completedAt: new Date()
        }
      })

      throw new ExternalServiceError('Failed to queue agent run. Please try again.', 'qstash')
    }

  } catch (dbError) {
    console.error('Database error creating agent run:', dbError)
    throw new ExternalServiceError('Failed to create agent run record', 'database')
  }
})

// Helper function to estimate queue position
async function getQueuePosition(agentType: string, priority: string): Promise<number> {
  try {
    const queuedRuns = await prisma.agentRun.count({
      where: {
        agentType,
        status: { in: ['pending', 'queued'] },
        priority: {
          in: priority === 'high' 
            ? ['high'] 
            : priority === 'normal' 
              ? ['high', 'normal'] 
              : ['high', 'normal', 'low']
        }
      }
    })
    return Math.max(1, queuedRuns)
  } catch (error) {
    console.error('Error calculating queue position:', error)
    return 1
  }
}

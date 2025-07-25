import { assertQStashSignature } from '@/lib/queue/qstash'
import { prisma } from '@/lib/db/client'
import { runAgentChain } from '@/lib/utils/core'

// Ensure all agent modules are imported so their registration side-effects run
import '@/lib/ai'

export const runtime = 'nodejs' // disable edge runtime because we rely on Node libs

export async function POST( request: Request ) {
  // 1. Verify signature early to prevent waste
  await assertQStashSignature( request )

  const payload = ( await request.json() ) as {
    runId: string
    agentType: string
    input: unknown
    userId?: string | null
  }

  if ( !payload?.runId ) {
    return Response.json( { error: 'Missing runId' }, { status: 400 } )
  }

  // Mark as IN_PROGRESS
  await prisma.agentRun.update( {
    where: { id: payload.runId },
    data: { status: 'running' },
  } )

  try {
    // Execute chain (delegates to specific agent modules)
    const output = await runAgentChain( {
      agentType: payload.agentType as any,
      input: payload.input,
      runId: payload.runId,
      userId: payload.userId ?? null,
    } )

    const finished = new Date()
    // compute duration by reading createdAt
    const started = await prisma.agentRun.findUnique( { select: { createdAt: true }, where: { id: payload.runId } } )
    const durationMs = started ? finished.getTime() - started.createdAt.getTime() : null

    await prisma.agentRun.update( {
      where: { id: payload.runId },
      data: {
        status: 'completed',
        completedAt: finished,
        duration: durationMs ?? undefined,
        output,
      },
    } )

    return Response.json( { ok: true } )
  } catch ( err ) {
    console.error( 'Agent run failed', err )
    await prisma.agentRun.update( {
      where: { id: payload.runId },
      data: {
        status: 'failed',
        error: `${err}`.substring( 0, 1000 ),
        completedAt: new Date(),
      },
    } )
    return Response.json( { error: 'Agent failed' }, { status: 500 } )
  }
}

/*
 * Core agent orchestration utilities and shared types.
 * All high-level chains should register themselves in the `registry` below so
 * the worker can execute them dynamically.
 */

import { z } from 'zod'
import { prisma } from '@/lib/db/client'

export interface AgentContext {
  /** Authenticated user id that triggered the run */
  userId?: string | null
  /** Organisation id of the user */
  orgId?: string | null
  /** Prisma AgentRun id – for step telemetry */
  runId: string
}

export type Agent<I, O> = (ctx: AgentContext, input: I) => Promise<O>

// ---------------------- Registry ----------------------

const registry = new Map<string, Agent<any, any>>()

export function registerAgent<I, O>(agentType: string, agent: Agent<I, O>) {
  if (registry.has(agentType)) {
    throw new Error(`Agent type ${agentType} already registered`)
  }
  registry.set(agentType, agent)
}

export async function runAgentChain(opts: {
  agentType: string
  input: unknown
  runId: string
  userId?: string | null
  orgId?: string | null
}) {
  const { agentType, input, runId, userId, orgId } = opts
  const agent = registry.get(agentType)
  if (!agent) {
    throw new Error(`Unknown agent type: ${agentType}`)
  }

  // Persist start of step if not done yet
  await prisma.agentRun.update({
    where: { id: runId },
    data: { agentType },
  })

  return agent({ userId, orgId, runId }, input)
}

// ---------------------- Zod helpers ----------------------

export function zInput<T extends z.ZodTypeAny>(shape: T) {
  return shape
}

export function zOutput<T extends z.ZodTypeAny>(shape: T) {
  return shape
}

// ---------------------- Fire-Enrich registration placeholder ----------------------

// Actual agent implementations will import { registerAgent } and call it at
// module init time, e.g.:
// registerAgent('ENRICH', enrichAgent)

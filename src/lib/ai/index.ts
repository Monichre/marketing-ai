import { registerAgent, AgentContext } from '@/lib/utils/core'
import { AgentOrchestrator } from './agent-architecture/orchestrator'

// Enhanced AI Services
export * from './core'
export * from './services/openai-enhanced'
export { OpenAIService } from './services/openai'

// Types
export * from './types'

// TODO: Parameterise API keys via env or provider registry.
const orchestrator = new AgentOrchestrator(
  process.env.FIRECRAWL_API_KEY || '',
  process.env.OPENAI_API_KEY || ''
)

async function enrichAgent(
  ctx: AgentContext,
  input: {
    row: Record<string, string>
    fields: Array<{ name: string; type: string }>
    emailColumn: string
  }
) {
  const result = await orchestrator.enrichRow(
    input.row,
    // expecting types from fire-enrich; pass as-is for now
    input.fields as any,
    input.emailColumn
  )

  // Optionally persist company/entity to DB here (skipped for MVP)

  return result
}

registerAgent( 'ENRICH', enrichAgent )

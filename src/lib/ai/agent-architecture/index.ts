import { AgentOrchestrator } from './orchestrator';

export { AgentOrchestrator } from './orchestrator';
// Types moved to @/lib/ai/types/enrichment

// Factory function for easy initialization
export function createAgentOrchestrator(
  firecrawlApiKey: string,
  openaiApiKey: string
) {
  return new AgentOrchestrator(firecrawlApiKey, openaiApiKey);
}
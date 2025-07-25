import { registerPipeline } from "../shared/lib/registry"
import type { Pipeline } from "../shared/lib/types"

// Import existing pipeline components
// These imports will need to be adjusted based on your actual component structure
import { AgentSandbox } from "./agent-sandbox/agent"
import { DocumentProcessor } from "./document-processing/document-processor"

/**
 * Register existing pipelines
 */
export function registerExistingPipelines() {
  // Agent Sandbox Pipeline
  const agentSandboxPipeline: Pipeline = {
    id: "agent-sandbox",
    name: "AI Agent Sandbox",
    description: "Interactive AI agent for complex conversations and task automation",
    shortDescription: "Chat with AI agents and automate complex workflows",
    icon: "🤖",
    component: AgentSandbox,
    features: [
      "Multi-turn conversations",
      "Task automation",
      "Real-time streaming",
      "Custom workflows",
      "Rate limiting",
      "Token tracking"
    ],
    status: "active",
    category: "ai-agents",
    complexity: "intermediate",
    estimatedTime: 300, // 5 minutes
    tags: ["ai", "chat", "automation", "featured"],
    metadata: {
      version: "1.0",
      author: "Marketing AI Team",
      lastUpdated: new Date().toISOString(),
    }
  }

  // Document Processing Pipeline
  const documentProcessingPipeline: Pipeline = {
    id: "document-processing",
    name: "Document Processor",
    description: "Upload, analyze, and extract insights from various document formats",
    shortDescription: "AI-powered document analysis and insight extraction",
    icon: "📄",
    component: DocumentProcessor,
    features: [
      "Multi-format support",
      "AI-powered analysis",
      "Text extraction",
      "Insight generation",
      "Batch processing",
      "Vector search"
    ],
    status: "active",
    category: "document-processing",
    complexity: "beginner",
    estimatedTime: 180, // 3 minutes
    tags: ["documents", "analysis", "extraction", "featured"],
    metadata: {
      version: "1.0",
      author: "Marketing AI Team",
      lastUpdated: new Date().toISOString(),
    }
  }

  // Register the pipelines
  registerPipeline( agentSandboxPipeline )
  registerPipeline( documentProcessingPipeline )

  console.log( "✅ Existing pipelines registered successfully" )
}

/**
 * Template for adding new pipelines
 */
export function createPipelineTemplate(
  id: string,
  name: string,
  description: string,
  component: React.ComponentType<any>,
  options: Partial<Omit<Pipeline, 'id' | 'name' | 'description' | 'component'>> = {}
): Pipeline {
  return {
    id,
    name,
    description,
    component,
    // Defaults
    shortDescription: description,
    icon: "⚙️",
    features: [],
    status: "active",
    category: "custom",
    complexity: "intermediate",
    estimatedTime: 300,
    tags: [],
    metadata: {
      version: "1.0",
      author: "Marketing AI Team",
      lastUpdated: new Date().toISOString(),
    },
    // Override with provided options
    ...options,
  }
}

/**
 * Example of how to add a new pipeline
 */
export function addNewPipeline(
  component: React.ComponentType<any>,
  config: {
    id: string
    name: string
    description: string
    category?: Pipeline['category']
    complexity?: Pipeline['complexity']
    features?: string[]
    tags?: string[]
    estimatedTime?: number
    icon?: string
  }
) {
  const pipeline = createPipelineTemplate(
    config.id,
    config.name,
    config.description,
    component,
    {
      category: config.category || "custom",
      complexity: config.complexity || "intermediate",
      features: config.features || [],
      tags: config.tags || [],
      estimatedTime: config.estimatedTime || 300,
      icon: config.icon || "⚙️",
    }
  )

  registerPipeline( pipeline )
  return pipeline
}

// Auto-register existing pipelines when this module is imported
registerExistingPipelines() 
/**
 * Centralized AI types for the Marketing AI platform
 * This file re-exports all AI-related types from specialized modules
 */

// Re-export enrichment types
export * from './enrichment';

// Re-export research types  
export * from './research';

// Re-export AI service types
export * from './ai-services';

// Company Interface for Brand Monitor
export interface Company {
  id: string
  url: string
  name: string
  description: string
  industry: string
  logo?: string
  favicon?: string
  scraped: boolean
  scrapedData?: {
    title?: string
    description?: string
    keywords?: string[]
    mainContent?: string
    mainProducts?: string[]
    competitors?: string[]
    ogImage?: string
    favicon?: string
  }
}

// SSE Event Types for Brand Monitor
export type AnalysisStage = 'initializing' | 'scraping_competitors' | 'generating_prompts' | 'analyzing' | 'scoring' | 'completed'

export interface ProgressData {
  stage: AnalysisStage
  progress: number
  message: string
}

export interface CompetitorFoundData {
  competitor: string
  url?: string
  metadata?: Record<string, any>
}

export interface PromptGeneratedData {
  prompt: string
  category: string
}

export interface AnalysisProgressData {
  stage: AnalysisStage
  progress: number
  message: string
  currentProvider?: string
  currentPrompt?: string
  competitors?: string[]
  prompts?: string[]
  partialResults?: PartialResultData[]
}

export interface PartialResultData {
  prompt: string
  provider: string
  brandMentioned: boolean
  brandPosition?: number
  sentiment: 'positive' | 'neutral' | 'negative'
  response?: string
}

export interface ScoringProgressData {
  stage: 'calculating_scores' | 'finalizing'
  progress: number
  message: string
}

export interface SSEEvent {
  type: 'progress' | 'competitor_found' | 'prompt_generated' | 'analysis_progress' | 'partial_result' | 'scoring_progress' | 'credits' | 'complete' | 'error'
  data: ProgressData | CompetitorFoundData | PromptGeneratedData | AnalysisProgressData | PartialResultData | ScoringProgressData | any
}

// AI Response Types
export interface AIResponse {
  prompt: string
  provider: string
  response: string
  brandMentioned: boolean
  brandPosition?: number
  sentiment: 'positive' | 'neutral' | 'negative'
  timestamp: Date
  detectionDetails?: {
    brandMatches?: Array<{
      text: string
      confidence: number
      startIndex: number
      endIndex: number
    }>
    competitorMatches?: Map<string, Array<{
      text: string
      confidence: number
      startIndex: number
      endIndex: number
    }>> | Record<string, Array<{
      text: string
      confidence: number
      startIndex: number
      endIndex: number
    }>>
  }
}
import type { ReactNode, ComponentType } from "react"

/**
 * Core Pipeline Types
 */
export type PipelineId = string

export interface Pipeline {
  id: PipelineId
  name: string
  description: string
  shortDescription?: string
  icon: ReactNode
  component: ComponentType<any>
  features: string[]
  status: PipelineStatus
  category: PipelineCategory
  complexity: PipelineComplexity
  estimatedTime?: number // in seconds
  tags?: string[]
  metadata?: Record<string, any>
}

export type PipelineStatus = "active" | "inactive" | "beta" | "deprecated" | "coming-soon"
export type PipelineCategory = "ai-agents" | "document-processing" | "data-analysis" | "content-generation" | "automation" | "custom"
export type PipelineComplexity = "beginner" | "intermediate" | "advanced" | "expert"

/**
 * Pipeline Execution States
 */
export type ExecutionState = "idle" | "loading" | "processing" | "paused" | "success" | "error" | "cancelled"

export interface PipelineExecutionStatus {
  state: ExecutionState
  progress: number
  currentStep?: string
  totalSteps?: number
  completedSteps?: number
  message?: string
  error?: string
  startedAt?: Date
  estimatedCompletion?: Date
  metadata?: Record<string, any>
}

/**
 * Pipeline Results
 */
export interface ProcessingResult {
  success: boolean
  data?: any
  error?: string
  warnings?: string[]
  metadata?: Record<string, any>
  executionTime?: number
  tokens?: TokenUsage
}

export interface TokenUsage {
  promptTokens: number
  completionTokens: number
  totalTokens: number
  cost?: number
}

/**
 * Pipeline Input/Output
 */
export interface PipelineInput {
  [key: string]: any
}

export interface PipelineOutput {
  [key: string]: any
}

/**
 * Pipeline Configuration
 */
export interface PipelineConfig {
  maxRetries?: number
  timeout?: number
  parallelExecution?: boolean
  saveResults?: boolean
  notifyOnComplete?: boolean
  customSettings?: Record<string, any>
}

/**
 * Pipeline Step Definition
 */
export interface PipelineStep {
  id: string
  name: string
  description?: string
  status: ExecutionState
  progress?: number
  result?: any
  error?: string
  duration?: number
}

/**
 * Navigation and History
 */
export interface NavigationState {
  currentPipeline: PipelineId | null
  previousPipeline: PipelineId | null
  history: PipelineId[]
  canGoBack: boolean
  canGoForward: boolean
}

export interface PipelineAction {
  type: string
  payload?: any
  timestamp: Date
  pipelineId: PipelineId
}

/**
 * Context Types
 */
export interface PipelineContextValue {
  // Current state
  activePipeline: PipelineId | null
  availablePipelines: Pipeline[]
  executionStatus: PipelineExecutionStatus
  navigationState: NavigationState
  
  // Actions
  switchPipeline: (pipelineId: PipelineId) => void
  startPipeline: (input: PipelineInput, config?: PipelineConfig) => Promise<void>
  pausePipeline: () => void
  stopPipeline: () => void
  resetPipeline: () => void
  
  // Navigation
  goBack: () => void
  goForward: () => void
  
  // History
  addToHistory: (action: PipelineAction) => void
  clearHistory: () => void
}

/**
 * Component Props
 */
export interface PipelineLayoutProps {
  title?: string
  description?: string
  children: ReactNode
  sidebar?: ReactNode
  toolbar?: ReactNode
  footer?: ReactNode
  loading?: boolean
  error?: string
  className?: string
}

export interface PipelineRouterProps {
  defaultPipeline?: PipelineId
  onPipelineChange?: (pipelineId: PipelineId) => void
  className?: string
}

export interface StatusIndicatorProps {
  status: ExecutionState
  progress?: number
  message?: string
  showIcon?: boolean
  showProgress?: boolean
  variant?: "compact" | "detailed" | "inline"
  size?: "sm" | "md" | "lg"
  className?: string
}

/**
 * Animation and UI Types
 */
export type AnimationType = "slide" | "fade" | "scale" | "bounce" | "none"
export type AnimationDirection = "left" | "right" | "up" | "down"

export interface AnimationConfig {
  type: AnimationType
  direction?: AnimationDirection
  duration?: number
  delay?: number
  easing?: string
}

/**
 * Theme and Styling
 */
export interface PipelineTheme {
  colors: {
    primary: string
    secondary: string
    accent: string
    background: string
    surface: string
    text: string
    textSecondary: string
    border: string
    success: string
    warning: string
    error: string
  }
  spacing: {
    xs: string
    sm: string
    md: string
    lg: string
    xl: string
  }
  borderRadius: {
    sm: string
    md: string
    lg: string
    full: string
  }
  shadows: {
    sm: string
    md: string
    lg: string
  }
}

/**
 * Registry Types
 */
export interface PipelineRegistry {
  register: (pipeline: Pipeline) => void
  unregister: (pipelineId: PipelineId) => void
  get: (pipelineId: PipelineId) => Pipeline | undefined
  getAll: () => Pipeline[]
  getByCategory: (category: PipelineCategory) => Pipeline[]
  getByStatus: (status: PipelineStatus) => Pipeline[]
  search: (query: string) => Pipeline[]
}

/**
 * Hooks Return Types
 */
export interface UsePipelineReturn {
  pipeline: Pipeline | null
  status: PipelineExecutionStatus
  start: (input: PipelineInput, config?: PipelineConfig) => Promise<ProcessingResult>
  pause: () => void
  stop: () => void
  reset: () => void
  isRunning: boolean
  canPause: boolean
  canStop: boolean
  canReset: boolean
}

export interface UseNavigationReturn {
  currentPipeline: PipelineId | null
  availablePipelines: Pipeline[]
  switchTo: (pipelineId: PipelineId) => void
  goBack: () => void
  goForward: () => void
  canGoBack: boolean
  canGoForward: boolean
  history: PipelineId[]
}

/**
 * Error Types
 */
export class PipelineError extends Error {
  constructor(
    message: string,
    public code: string,
    public pipelineId?: PipelineId,
    public step?: string,
    public metadata?: Record<string, any>
  ) {
    super(message)
    this.name = "PipelineError"
  }
}

export class ValidationError extends PipelineError {
  constructor(message: string, pipelineId?: PipelineId, field?: string) {
    super(message, "VALIDATION_ERROR", pipelineId, undefined, { field })
    this.name = "ValidationError"
  }
}

export class ExecutionError extends PipelineError {
  constructor(message: string, pipelineId?: PipelineId, step?: string) {
    super(message, "EXECUTION_ERROR", pipelineId, step)
    this.name = "ExecutionError"
  }
} 
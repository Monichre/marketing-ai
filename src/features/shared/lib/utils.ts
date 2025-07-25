import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"
import type { 
  PipelineId, 
  Pipeline, 
  ExecutionState, 
  PipelineCategory,
  PipelineComplexity,
  ProcessingResult 
} from "./types"
import { PIPELINE_CATEGORIES, STATUS_CONFIG, COMPLEXITY_CONFIG, STORAGE_KEYS } from "./constants"

/**
 * Utility function for combining classes with Tailwind merge
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/**
 * Format execution time in human-readable format
 */
export function formatExecutionTime(seconds: number): string {
  if (seconds < 1) {
    return `${Math.round(seconds * 1000)}ms`
  }
  if (seconds < 60) {
    return `${Math.round(seconds)}s`
  }
  const minutes = Math.floor(seconds / 60)
  const remainingSeconds = Math.round(seconds % 60)
  return `${minutes}m ${remainingSeconds}s`
}

/**
 * Format file size in human-readable format
 */
export function formatFileSize(bytes: number): string {
  const sizes = ["Bytes", "KB", "MB", "GB", "TB"]
  if (bytes === 0) return "0 Bytes"
  const i = Math.floor(Math.log(bytes) / Math.log(1024))
  return `${Math.round(bytes / Math.pow(1024, i) * 100) / 100} ${sizes[i]}`
}

/**
 * Format date in relative time (e.g., "2 minutes ago")
 */
export function formatRelativeTime(date: Date): string {
  const now = new Date()
  const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000)

  if (diffInSeconds < 60) {
    return "just now"
  }

  const diffInMinutes = Math.floor(diffInSeconds / 60)
  if (diffInMinutes < 60) {
    return `${diffInMinutes} minute${diffInMinutes === 1 ? "" : "s"} ago`
  }

  const diffInHours = Math.floor(diffInMinutes / 60)
  if (diffInHours < 24) {
    return `${diffInHours} hour${diffInHours === 1 ? "" : "s"} ago`
  }

  const diffInDays = Math.floor(diffInHours / 24)
  if (diffInDays < 7) {
    return `${diffInDays} day${diffInDays === 1 ? "" : "s"} ago`
  }

  return date.toLocaleDateString()
}

/**
 * Generate a unique ID for pipelines or operations
 */
export function generateId(): string {
  return Math.random().toString(36).substring(2) + Date.now().toString(36)
}

/**
 * Validate pipeline ID format
 */
export function isValidPipelineId(id: string): boolean {
  return /^[a-z0-9-]+$/.test(id) && id.length >= 3 && id.length <= 50
}

/**
 * Get category metadata for a pipeline category
 */
export function getCategoryMetadata(category: PipelineCategory) {
  return PIPELINE_CATEGORIES[category] || PIPELINE_CATEGORIES.custom
}

/**
 * Get status configuration for an execution state
 */
export function getStatusConfig(status: ExecutionState) {
  return STATUS_CONFIG[status] || STATUS_CONFIG.idle
}

/**
 * Get complexity configuration
 */
export function getComplexityConfig(complexity: PipelineComplexity) {
  return COMPLEXITY_CONFIG[complexity] || COMPLEXITY_CONFIG.beginner
}

/**
 * Calculate progress percentage
 */
export function calculateProgress(
  completedSteps: number, 
  totalSteps: number
): number {
  if (totalSteps === 0) return 0
  return Math.min(Math.round((completedSteps / totalSteps) * 100), 100)
}

/**
 * Estimate completion time based on progress
 */
export function estimateCompletion(
  startTime: Date,
  progress: number
): Date | null {
  if (progress <= 0) return null
  
  const elapsed = Date.now() - startTime.getTime()
  const estimatedTotal = elapsed / (progress / 100)
  const remaining = estimatedTotal - elapsed
  
  return new Date(Date.now() + remaining)
}

/**
 * Search pipelines by name, description, or tags
 */
export function searchPipelines(
  pipelines: Pipeline[], 
  query: string
): Pipeline[] {
  if (!query.trim()) return pipelines

  const normalizedQuery = query.toLowerCase().trim()
  
  return pipelines.filter(pipeline => 
    pipeline.name.toLowerCase().includes(normalizedQuery) ||
    pipeline.description.toLowerCase().includes(normalizedQuery) ||
    pipeline.shortDescription?.toLowerCase().includes(normalizedQuery) ||
    pipeline.features.some(feature => 
      feature.toLowerCase().includes(normalizedQuery)
    ) ||
    pipeline.tags?.some(tag => 
      tag.toLowerCase().includes(normalizedQuery)
    )
  )
}

/**
 * Filter pipelines by category
 */
export function filterByCategory(
  pipelines: Pipeline[], 
  category: PipelineCategory
): Pipeline[] {
  return pipelines.filter(pipeline => pipeline.category === category)
}

/**
 * Sort pipelines by various criteria
 */
export function sortPipelines(
  pipelines: Pipeline[],
  sortBy: "name" | "complexity" | "category" | "status" = "name"
): Pipeline[] {
  return [...pipelines].sort((a, b) => {
    switch (sortBy) {
      case "name":
        return a.name.localeCompare(b.name)
      case "complexity":
        const complexityOrder = ["beginner", "intermediate", "advanced", "expert"]
        return complexityOrder.indexOf(a.complexity) - complexityOrder.indexOf(b.complexity)
      case "category":
        return a.category.localeCompare(b.category)
      case "status":
        const statusOrder = ["active", "beta", "inactive", "deprecated", "coming-soon"]
        return statusOrder.indexOf(a.status) - statusOrder.indexOf(b.status)
      default:
        return 0
    }
  })
}

/**
 * Validate pipeline input
 */
export function validatePipelineInput(
  input: any, 
  requiredFields: string[]
): { isValid: boolean; errors: string[] } {
  const errors: string[] = []
  
  if (!input || typeof input !== "object") {
    errors.push("Input must be an object")
    return { isValid: false, errors }
  }

  for (const field of requiredFields) {
    if (!(field in input) || input[field] === null || input[field] === undefined) {
      errors.push(`Required field '${field}' is missing`)
    } else if (typeof input[field] === "string" && input[field].trim() === "") {
      errors.push(`Required field '${field}' cannot be empty`)
    }
  }

  return { isValid: errors.length === 0, errors }
}

/**
 * Deep clone an object
 */
export function deepClone<T>(obj: T): T {
  if (obj === null || typeof obj !== "object") return obj
  if (obj instanceof Date) return new Date(obj.getTime()) as T
  if (obj instanceof Array) return obj.map(item => deepClone(item)) as T
  if (typeof obj === "object") {
    const clonedObj = {} as T
    for (const key in obj) {
      if (obj.hasOwnProperty(key)) {
        clonedObj[key] = deepClone(obj[key])
      }
    }
    return clonedObj
  }
  return obj
}

/**
 * Debounce function for search and other operations
 */
export function debounce<T extends (...args: any[]) => any>(
  func: T,
  delay: number
): (...args: Parameters<T>) => void {
  let timeoutId: NodeJS.Timeout
  return (...args: Parameters<T>) => {
    clearTimeout(timeoutId)
    timeoutId = setTimeout(() => func(...args), delay)
  }
}

/**
 * Throttle function for performance-sensitive operations
 */
export function throttle<T extends (...args: any[]) => any>(
  func: T,
  delay: number
): (...args: Parameters<T>) => void {
  let lastCall = 0
  return (...args: Parameters<T>) => {
    const now = Date.now()
    if (now - lastCall >= delay) {
      lastCall = now
      func(...args)
    }
  }
}

/**
 * Local storage utilities with error handling
 */
export const storage = {
  get<T>(key: string, defaultValue?: T): T | null {
    try {
      const item = localStorage.getItem(key)
      return item ? JSON.parse(item) : defaultValue || null
    } catch {
      return defaultValue || null
    }
  },

  set(key: string, value: any): boolean {
    try {
      localStorage.setItem(key, JSON.stringify(value))
      return true
    } catch {
      return false
    }
  },

  remove(key: string): boolean {
    try {
      localStorage.removeItem(key)
      return true
    } catch {
      return false
    }
  },

  clear(): boolean {
    try {
      localStorage.clear()
      return true
    } catch {
      return false
    }
  }
}

/**
 * URL utilities for sharing and bookmarking
 */
export function createShareableUrl(
  pipelineId: PipelineId, 
  input?: any
): string {
  const baseUrl = window.location.origin + window.location.pathname
  const params = new URLSearchParams()
  params.set("pipeline", pipelineId)
  if (input) {
    params.set("input", btoa(JSON.stringify(input)))
  }
  return `${baseUrl}?${params.toString()}`
}

export function parseUrlParams(): { 
  pipelineId?: PipelineId; 
  input?: any 
} {
  const params = new URLSearchParams(window.location.search)
  const pipelineId = params.get("pipeline") || undefined
  let input: any = undefined
  
  try {
    const inputParam = params.get("input")
    if (inputParam) {
      input = JSON.parse(atob(inputParam))
    }
  } catch {
    // Ignore invalid input parameter
  }

  return { pipelineId, input }
}

/**
 * Error handling utilities
 */
export function createErrorMessage(
  error: unknown,
  context?: string
): string {
  if (error instanceof Error) {
    return context ? `${context}: ${error.message}` : error.message
  }
  if (typeof error === "string") {
    return context ? `${context}: ${error}` : error
  }
  return context ? `${context}: An unknown error occurred` : "An unknown error occurred"
}

export function isNetworkError(error: unknown): boolean {
  return error instanceof Error && (
    error.message.includes("fetch") ||
    error.message.includes("network") ||
    error.message.includes("connection")
  )
}

/**
 * Performance monitoring utilities
 */
export class PerformanceMonitor {
  private startTime: number
  private checkpoints: Map<string, number> = new Map()

  constructor() {
    this.startTime = performance.now()
  }

  checkpoint(name: string): void {
    this.checkpoints.set(name, performance.now())
  }

  getElapsed(checkpoint?: string): number {
    const endTime = checkpoint 
      ? this.checkpoints.get(checkpoint) || performance.now()
      : performance.now()
    return endTime - this.startTime
  }

  getCheckpointTime(checkpoint: string): number | null {
    return this.checkpoints.get(checkpoint) || null
  }

  getReport(): Record<string, number> {
    const report: Record<string, number> = {
      total: this.getElapsed()
    }
    
    for (const [name, time] of this.checkpoints) {
      report[name] = time - this.startTime
    }
    
    return report
  }
}

/**
 * Result analysis utilities
 */
export function analyzeResults(results: ProcessingResult[]): {
  successRate: number
  averageExecutionTime: number
  totalTokensUsed: number
  mostCommonErrors: string[]
} {
  if (results.length === 0) {
    return {
      successRate: 0,
      averageExecutionTime: 0,
      totalTokensUsed: 0,
      mostCommonErrors: []
    }
  }

  const successful = results.filter(r => r.success)
  const successRate = (successful.length / results.length) * 100

  const totalTime = results.reduce((sum, r) => sum + (r.executionTime || 0), 0)
  const averageExecutionTime = totalTime / results.length

  const totalTokensUsed = results.reduce((sum, r) => sum + (r.tokens?.totalTokens || 0), 0)

  const errorCounts = new Map<string, number>()
  results.filter(r => !r.success && r.error).forEach(r => {
    const error = r.error!
    errorCounts.set(error, (errorCounts.get(error) || 0) + 1)
  })

  const mostCommonErrors = Array.from(errorCounts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([error]) => error)

  return {
    successRate,
    averageExecutionTime,
    totalTokensUsed,
    mostCommonErrors
  }
} 
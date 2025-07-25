import React from 'react'
import type {
  Pipeline,
  PipelineId,
  PipelineRegistry,
  PipelineCategory,
  PipelineStatus,
} from './types'
import {searchPipelines, filterByCategory, sortPipelines} from './utils'

/**
 * Pipeline Registry Implementation
 * Manages registration and discovery of processing pipelines
 */
class PipelineRegistryImpl implements PipelineRegistry {
  private pipelines = new Map<PipelineId, Pipeline>()
  private listeners = new Set<(pipelines: Pipeline[]) => void>()

  /**
   * Register a new pipeline
   */
  register(pipeline: Pipeline): void {
    if (this.pipelines.has(pipeline.id)) {
      console.warn(
        `Pipeline ${pipeline.id} is already registered. Overwriting.`
      )
    }

    // Validate pipeline structure
    this.validatePipeline(pipeline)

    this.pipelines.set(pipeline.id, {...pipeline})
    this.notifyListeners()
  }

  /**
   * Unregister a pipeline
   */
  unregister(pipelineId: PipelineId): void {
    if (this.pipelines.delete(pipelineId)) {
      this.notifyListeners()
    }
  }

  /**
   * Get a specific pipeline by ID
   */
  get(pipelineId: PipelineId): Pipeline | undefined {
    return this.pipelines.get(pipelineId)
  }

  /**
   * Get all registered pipelines
   */
  getAll(): Pipeline[] {
    return Array.from(this.pipelines.values())
  }

  /**
   * Get pipelines by category
   */
  getByCategory(category: PipelineCategory): Pipeline[] {
    return filterByCategory(this.getAll(), category)
  }

  /**
   * Get pipelines by status
   */
  getByStatus(status: PipelineStatus): Pipeline[] {
    return this.getAll().filter((pipeline) => pipeline.status === status)
  }

  /**
   * Search pipelines by query
   */
  search(query: string): Pipeline[] {
    return searchPipelines(this.getAll(), query)
  }

  /**
   * Get active pipelines (status: active or beta)
   */
  getActive = (): Pipeline[] => {
    return this.getAll().filter(
      (pipeline) => pipeline.status === 'active' || pipeline.status === 'beta'
    )
  }

  /**
   * Get featured pipelines (active with specific features)
   */
  getFeatured = (): Pipeline[] => {
    return this.getActive()
      .filter((pipeline) => pipeline.tags?.includes('featured'))
      .slice(0, 6)
  }

  /**
   * Get recent pipelines (by registration order)
   */
  getRecent(limit = 5): Pipeline[] {
    return this.getActive().slice(-limit).reverse()
  }

  /**
   * Get recommended pipelines based on category usage
   */
  getRecommended(currentPipelineId?: PipelineId, limit = 3): Pipeline[] {
    const currentPipeline = currentPipelineId
      ? this.get(currentPipelineId)
      : null
    let candidates = this.getActive()

    // If we have a current pipeline, prioritize same category
    if (currentPipeline) {
      candidates = candidates.filter((p) => p.id !== currentPipelineId)
      const sameCategory = candidates.filter(
        (p) => p.category === currentPipeline.category
      )
      const otherCategories = candidates.filter(
        (p) => p.category !== currentPipeline.category
      )
      candidates = [...sameCategory, ...otherCategories]
    }

    return candidates.slice(0, limit)
  }

  /**
   * Get pipeline statistics
   */
  getStatistics(): {
    total: number
    byCategory: Record<PipelineCategory, number>
    byStatus: Record<PipelineStatus, number>
    byComplexity: Record<string, number>
  } {
    const pipelines = this.getAll()

    const byCategory = pipelines.reduce(
      (acc, pipeline) => {
        acc[pipeline.category] = (acc[pipeline.category] || 0) + 1
        return acc
      },
      {} as Record<PipelineCategory, number>
    )

    const byStatus = pipelines.reduce(
      (acc, pipeline) => {
        acc[pipeline.status] = (acc[pipeline.status] || 0) + 1
        return acc
      },
      {} as Record<PipelineStatus, number>
    )

    const byComplexity = pipelines.reduce(
      (acc, pipeline) => {
        acc[pipeline.complexity] = (acc[pipeline.complexity] || 0) + 1
        return acc
      },
      {} as Record<string, number>
    )

    return {
      total: pipelines.length,
      byCategory,
      byStatus,
      byComplexity,
    }
  }

  /**
   * Validate pipeline structure
   */
  private validatePipeline(pipeline: Pipeline): void {
    const requiredFields = [
      'id',
      'name',
      'description',
      'component',
      'category',
      'status',
      'complexity',
    ]

    for (const field of requiredFields) {
      if (
        !(field in pipeline) ||
        pipeline[field as keyof Pipeline] === undefined
      ) {
        throw new Error(
          `Pipeline validation failed: Missing required field '${field}'`
        )
      }
    }

    if (typeof pipeline.id !== 'string' || pipeline.id.length === 0) {
      throw new Error(
        'Pipeline validation failed: ID must be a non-empty string'
      )
    }

    if (typeof pipeline.name !== 'string' || pipeline.name.length === 0) {
      throw new Error(
        'Pipeline validation failed: Name must be a non-empty string'
      )
    }

    if (typeof pipeline.component !== 'function') {
      throw new Error(
        'Pipeline validation failed: Component must be a React component'
      )
    }
  }

  /**
   * Subscribe to pipeline changes
   */
  subscribe(listener: (pipelines: Pipeline[]) => void): () => void {
    this.listeners.add(listener)

    // Return unsubscribe function
    return () => {
      this.listeners.delete(listener)
    }
  }

  /**
   * Notify all listeners of changes
   */
  private notifyListeners(): void {
    const pipelines = this.getAll()
    this.listeners.forEach((listener) => listener(pipelines))
  }

  /**
   * Clear all registered pipelines (useful for testing)
   */
  clear(): void {
    this.pipelines.clear()
    this.notifyListeners()
  }

  /**
   * Export pipelines configuration (useful for backup/restore)
   */
  export(): Pipeline[] {
    return this.getAll()
  }

  /**
   * Import pipelines configuration
   */
  import(pipelines: Pipeline[]): void {
    this.clear()
    pipelines.forEach((pipeline) => this.register(pipeline))
  }

  /**
   * Bulk register multiple pipelines
   */
  registerMany(pipelines: Pipeline[]): void {
    pipelines.forEach((pipeline) => this.register(pipeline))
  }
}

// Create singleton instance
export const pipelineRegistry = new PipelineRegistryImpl()

// Export helper functions for easier usage
export const {
  register: registerPipeline,
  unregister: unregisterPipeline,
  get: getPipeline,
  getAll: getAllPipelines,
  getByCategory: getPipelinesByCategory,
  getByStatus: getPipelinesByStatus,
  search: searchRegisteredPipelines,
  getActive: getActivePipelines,
  getFeatured: getFeaturedPipelines,
  getRecent: getRecentPipelines,
  getRecommended: getRecommendedPipelines,
  getStatistics: getPipelineStatistics,
  subscribe: subscribeToPipelineChanges,
  clear: clearPipelineRegistry,
} = pipelineRegistry

/**
 * Decorator function for auto-registering pipeline components
 */
export function withPipelineRegistration<T extends Pipeline>(
  pipelineConfig: Omit<T, 'component'>
) {
  return function (Component: T['component']) {
    const pipeline: Pipeline = {
      ...pipelineConfig,
      component: Component,
    } as Pipeline

    // Auto-register when the component is imported
    registerPipeline(pipeline)

    return Component
  }
}

/**
 * React hook for accessing the registry
 */
export function usePipelineRegistry() {
  return {
    register: registerPipeline,
    unregister: unregisterPipeline,
    get: getPipeline,
    getAll: getAllPipelines,
    getByCategory: getPipelinesByCategory,
    getByStatus: getPipelinesByStatus,
    search: searchRegisteredPipelines,
    getActive: getActivePipelines,
    getFeatured: getFeaturedPipelines,
    getRecent: getRecentPipelines,
    getRecommended: getRecommendedPipelines,
    getStatistics: getPipelineStatistics,
    subscribe: subscribeToPipelineChanges,
  }
}

/**
 * Higher-order component for providing registry context
 */
export function withPipelineRegistry<P extends object>(
  Component: React.ComponentType<P>
) {
  return function PipelineRegistryProvider(props: P) {
    return React.createElement(Component, props)
  }
}

// Default export
export default pipelineRegistry

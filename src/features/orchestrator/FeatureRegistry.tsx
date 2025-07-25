import {Feature} from './types'

/**
 * Feature Registry - Manages registration and discovery of features
 * Inspired by the existing PipelineRegistry pattern
 */
class FeatureRegistryImpl {
  private features = new Map<string, Feature>()
  private listeners = new Set<(features: Feature[]) => void>()

  /**
   * Register a new feature
   */
  register(feature: Feature): void {
    const featureId = feature.metadata.id

    if (this.features.has(featureId)) {
      console.warn(`Feature ${featureId} is already registered. Overwriting.`)
    }

    // Validate feature structure
    this.validateFeature(feature)

    this.features.set(featureId, {...feature})
    this.notifyListeners()
  }

  /**
   * Unregister a feature
   */
  unregister(featureId: string): void {
    if (this.features.delete(featureId)) {
      this.notifyListeners()
    }
  }

  /**
   * Get a specific feature
   */
  get(featureId: string): Feature | undefined {
    return this.features.get(featureId)
  }

  /**
   * Get all registered features
   */
  getAll(): Feature[] {
    return Array.from(this.features.values())
  }

  /**
   * Get features by category
   */
  getByCategory(category: Feature['metadata']['category']): Feature[] {
    return this.getAll().filter(
      (feature) => feature.metadata.category === category
    )
  }

  /**
   * Search features by query
   */
  search(query: string): Feature[] {
    const lowerQuery = query.toLowerCase()
    return this.getAll().filter((feature) => {
      const {name, description, tags = []} = feature.metadata
      return (
        name.toLowerCase().includes(lowerQuery) ||
        description.toLowerCase().includes(lowerQuery) ||
        tags.some((tag) => tag.toLowerCase().includes(lowerQuery))
      )
    })
  }

  /**
   * Subscribe to registry changes
   */
  subscribe(listener: (features: Feature[]) => void): () => void {
    this.listeners.add(listener)
    return () => this.listeners.delete(listener)
  }

  /**
   * Clear all features
   */
  clear(): void {
    this.features.clear()
    this.notifyListeners()
  }

  /**
   * Validate feature structure
   */
  private validateFeature(feature: Feature): void {
    const {metadata, component} = feature

    if (!metadata || typeof metadata !== 'object') {
      throw new Error('Feature validation failed: Invalid metadata')
    }

    const requiredFields = ['id', 'name', 'description', 'category']
    for (const field of requiredFields) {
      if (!metadata[field as keyof typeof metadata]) {
        throw new Error(
          `Feature validation failed: Missing required field '${field}' in metadata`
        )
      }
    }

    if (typeof component !== 'function') {
      throw new Error(
        'Feature validation failed: Component must be a React component'
      )
    }
  }

  /**
   * Notify all listeners of changes
   */
  private notifyListeners(): void {
    const features = this.getAll()
    this.listeners.forEach((listener) => listener(features))
  }

  /**
   * Get feature statistics
   */
  getStatistics() {
    const features = this.getAll()
    const byCategory = features.reduce(
      (acc, feature) => {
        const category = feature.metadata.category
        acc[category] = (acc[category] || 0) + 1
        return acc
      },
      {} as Record<string, number>
    )

    return {
      total: features.length,
      byCategory,
      withContextPanel: features.filter((f) => f.contextPanel).length,
      withPreload: features.filter((f) => f.config?.preload).length,
    }
  }
}

// Create singleton instance
export const featureRegistry = new FeatureRegistryImpl()

// Export convenience methods
export const {
  register: registerFeature,
  unregister: unregisterFeature,
  get: getFeature,
  getAll: getAllFeatures,
  getByCategory: getFeaturesByCategory,
  search: searchFeatures,
  subscribe: subscribeToFeatureChanges,
  clear: clearFeatureRegistry,
  getStatistics: getFeatureStatistics,
} = featureRegistry

// Default export
export default featureRegistry

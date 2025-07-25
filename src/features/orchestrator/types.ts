import { ReactNode, ComponentType } from 'react'

// Feature status type
export type FeatureStatus = 'idle' | 'loading' | 'active' | 'error' | 'suspended'

// Feature metadata
export interface FeatureMetadata {
  id: string
  name: string
  description: string
  icon: ReactNode | string
  category: 'enrichment' | 'document-processing' | 'ai-agents' | 'analytics'
  tags?: string[]
  version?: string
  author?: string
  lastUpdated?: string
}

// Feature configuration
export interface FeatureConfig {
  preload?: boolean
  preserveState?: boolean
  animationType?: 'fade' | 'slide' | 'scale' | 'morph'
  transitionDuration?: number
  requiresAuth?: boolean
  permissions?: string[]
}

// Feature definition
export interface Feature {
  metadata: FeatureMetadata
  component: ComponentType<any>
  config?: FeatureConfig
  contextPanel?: ComponentType<any>
  onActivate?: () => void | Promise<void>
  onDeactivate?: () => void | Promise<void>
}

// Feature state
export interface FeatureState {
  activeFeatureId: string | null
  previousFeatureId: string | null
  features: Map<string, Feature>
  featureStates: Map<string, any>
  status: FeatureStatus
  error?: Error | null
  transitionDirection?: 'forward' | 'backward'
}

// Feature orchestrator context value
export interface FeatureOrchestratorContextValue extends FeatureState {
  // Navigation actions
  activateFeature: ( featureId: string ) => Promise<void>
  deactivateFeature: () => void
  switchFeature: ( featureId: string ) => Promise<void>

  // State management
  getFeatureState: ( featureId: string ) => any
  setFeatureState: ( featureId: string, state: any ) => void
  clearFeatureState: ( featureId: string ) => void

  // Registry actions
  registerFeature: ( feature: Feature ) => void
  unregisterFeature: ( featureId: string ) => void
  getFeature: ( featureId: string ) => Feature | undefined
  getAllFeatures: () => Feature[]

  // Utility
  isFeatureActive: ( featureId: string ) => boolean
  canActivateFeature: ( featureId: string ) => boolean
}

// Animation variants for transitions
export interface TransitionVariant {
  initial: any
  animate: any
  exit: any
}

export interface TransitionVariants {
  slideForward?: TransitionVariant
  slideBackward?: TransitionVariant
  fade?: TransitionVariant
  scale?: TransitionVariant
  morph?: TransitionVariant
  [key: string]: TransitionVariant | undefined
}

// Keyboard shortcut definition
export interface KeyboardShortcut {
  key: string
  ctrl?: boolean
  cmd?: boolean
  alt?: boolean
  shift?: boolean
  action: () => void
  description?: string
} 
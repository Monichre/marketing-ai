// Main exports
export {
  FeatureOrchestratorProvider,
  useFeatureOrchestratorContext,
} from './context'

export {
  FeatureOrchestrator,
} from './components/FeatureOrchestrator'

export {
  AnimatedFeature,
} from './components/AnimatedFeature'

// Registry exports
export {
  featureRegistry,
  registerFeature,
  unregisterFeature,
  getFeature,
  getAllFeatures,
  searchFeatures,
  getFeaturesByCategory,
} from './FeatureRegistry'

// Hook exports
export {
  useFeatureOrchestrator,
} from './hooks/useFeatureOrchestrator'

export {
  useKeyboardShortcuts,
} from './hooks/useKeyboardShortcuts'

// Type exports
export type {
  Feature,
  FeatureMetadata,
  FeatureConfig,
  FeatureStatus,
  FeatureState,
  FeatureOrchestratorContextValue,
  TransitionVariant,
  TransitionVariants,
  KeyboardShortcut,
} from './types' 
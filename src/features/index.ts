// Main component
export { default as ProcessingPipelines } from "./processing/ProcessingPipelines"

// Shared components
export { PipelineLayout } from "./shared/components/pipeline-layout/PipelineLayout"
export { PipelineRouter } from "./shared/components/navigation/PipelineRouter"
export { StatusIndicator } from "./shared/components/status-indicators/StatusIndicator"

// Registry and utilities
export {
  pipelineRegistry,
  registerPipeline,
  unregisterPipeline,
  getPipeline,
  getAllPipelines,
  getPipelinesByCategory,
  getPipelinesByStatus,
  getActivePipelines,
  getFeaturedPipelines,
  getRecentPipelines,
  getRecommendedPipelines,
  getPipelineStatistics,
  subscribeToPipelineChanges,
  usePipelineRegistry,
  withPipelineRegistration,
} from "./shared/lib/registry.tsx"

// Utilities
export {
  cn,
  formatExecutionTime,
  formatFileSize,
  formatRelativeTime,
  generateId,
  isValidPipelineId,
  getCategoryMetadata,
  getStatusConfig,
  getComplexityConfig,
  calculateProgress,
  estimateCompletion,
  searchPipelines,
  filterByCategory,
  sortPipelines,
  validatePipelineInput,
  deepClone,
  debounce,
  throttle,
  storage,
  createShareableUrl,
  parseUrlParams,
  createErrorMessage,
  isNetworkError,
  PerformanceMonitor,
  analyzeResults,
} from "./shared/lib/utils"

// Constants
export {
  PIPELINE_CATEGORIES,
  DEFAULT_THEME,
  ANIMATIONS,
  MOTION_VARIANTS,
  LAYOUT,
  STATUS_CONFIG,
  COMPLEXITY_CONFIG,
  DEFAULT_PIPELINE_CONFIG,
  ERROR_CODES,
  ERROR_MESSAGES,
  STORAGE_KEYS,
  API_ENDPOINTS,
} from "./shared/lib/constants"

// Types
export type {
  PipelineId,
  Pipeline,
  PipelineStatus,
  PipelineCategory,
  PipelineComplexity,
  ExecutionState,
  PipelineExecutionStatus,
  ProcessingResult,
  TokenUsage,
  PipelineInput,
  PipelineOutput,
  PipelineConfig,
  PipelineStep,
  NavigationState,
  PipelineAction,
  PipelineContextValue,
  PipelineLayoutProps,
  PipelineRouterProps,
  StatusIndicatorProps,
  AnimationType,
  AnimationDirection,
  AnimationConfig,
  PipelineTheme,
  PipelineRegistry,
  UsePipelineReturn,
  UseNavigationReturn,
  PipelineError,
  ValidationError,
  ExecutionError,
} from "./shared/lib/types"

// Pipeline registration helpers
export {
  registerExistingPipelines,
  createPipelineTemplate,
  addNewPipeline,
} from "./processing/register-pipelines"

// Error classes
export {
  PipelineError,
  ValidationError,
  ExecutionError,
} from "./shared/lib/types" 
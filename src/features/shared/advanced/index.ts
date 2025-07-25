// Advanced Features - Phase 3 exports
// Main entry point for analytics, export/import, and testing utilities

// Analytics exports
export {
  UsageAnalytics,
  trackPipelineExecution,
  AnalyticsManager,
  type PipelineExecutionStats,
  type UsageStats,
} from '../components/analytics/UsageAnalytics';

// Export/Import system exports
export {
  PipelineExportManager,
  exportSinglePipeline,
  exportAllPipelines,
  createQuickShareUrl,
  useImportExport,
  type PipelineConfiguration,
  type ExportedPipelineData,
  type ShareableUrlData,
} from '../lib/pipeline-export';

// Testing utilities exports
export {
  createTestPipeline,
  mockLocalStorage,
  createPerformanceTest,
  generateMockExecutionHistory,
  generateMockPreferences,
} from '../testing/pipeline-integration.test';

// Re-export commonly used types for convenience
export type {
  PipelineId,
  PipelineExecutionStatus,
} from '../types';

// Advanced feature configuration
export const ADVANCED_FEATURES_CONFIG = {
  analytics: {
    enabled: true,
    maxStoredExecutions: 1000,
    retentionDays: 30,
    realTimeUpdates: true,
  },
  exportImport: {
    enabled: true,
    includeAnalyticsByDefault: true,
    maxFileSize: '10MB',
    supportedFormats: ['json'] as const,
  },
  shareableUrls: {
    enabled: true,
    maxUrlLength: 2048,
    compressionEnabled: true,
  },
  testing: {
    performanceThresholds: {
      initialLoad: 3000, // ms
      pipelineSwitching: 1000, // ms
      memoryUsage: 50, // MB
    },
    accessibilityScore: 95, // percentage
  },
} as const;

// Feature flags for gradual rollout
export const FEATURE_FLAGS = {
  ADVANCED_ANALYTICS: true,
  EXPORT_IMPORT_SYSTEM: true,
  SHAREABLE_URLS: true,
  PERFORMANCE_MONITORING: true,
  TESTING_UTILITIES: true,
} as const;

// Helper function to check if advanced features are available
export function isAdvancedFeatureEnabled(feature: keyof typeof FEATURE_FLAGS): boolean {
  return FEATURE_FLAGS[feature] && typeof window !== 'undefined';
}

// Main initialization function for advanced features
export function initializeAdvancedFeatures(options?: {
  enableAnalytics?: boolean;
  enableExportImport?: boolean;
  enableShareableUrls?: boolean;
}) {
  const {
    enableAnalytics = true,
    enableExportImport = true,
    enableShareableUrls = true,
  } = options || {};

  // Initialize analytics if enabled
  if (enableAnalytics && isAdvancedFeatureEnabled('ADVANCED_ANALYTICS')) {
    console.log('Advanced analytics initialized');
  }

  // Initialize export/import if enabled
  if (enableExportImport && isAdvancedFeatureEnabled('EXPORT_IMPORT_SYSTEM')) {
    console.log('Export/import system initialized');
  }

  // Initialize shareable URLs if enabled
  if (enableShareableUrls && isAdvancedFeatureEnabled('SHAREABLE_URLS')) {
    // Parse URL parameters on initialization
    try {
      const urlData = PipelineExportManager.parseShareableUrl();
      if (urlData) {
        console.log('Shareable URL detected:', urlData);
        // Could dispatch to global state or return for handling
        return urlData;
      }
    } catch (error) {
      console.warn('Failed to parse shareable URL:', error);
    }
  }

  return null;
}
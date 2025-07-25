// Unified Server Actions Framework
// Export all framework components for easy importing

export * from './base';
export * from './middleware';
export * from './decorators';

// Re-export commonly used Zod schemas for convenience
export { z } from 'zod';

// Quick start exports for common use cases
export {
  createServerAction,
  commonSchemas,
  parseFormData,
} from './base';

export {
  withAITextGeneration,
  withAIObjectGeneration,
  withFileProcessing,
  withDatabaseOperation,
  withStreamingResponse,
  withBatchProcessing,
  actionPatterns,
} from './middleware';

export {
  requireAuth,
  withRateLimit,
  withLogging,
  withSanitization,
  withCaching,
  withRetry,
  compose,
  commonPatterns,
} from './decorators';
// Brand Monitor Constants
export const CREDITS_PER_BRAND_ANALYSIS = 15

// Feature ID Constants  
export const FEATURE_ID_MESSAGES = 'messages'

// SSE Configuration
export const SSE_MAX_DURATION = 300000 // 5 minutes

// Error Messages
export const ERROR_MESSAGES = {
  INSUFFICIENT_CREDITS: 'Insufficient credits for this operation',
  VALIDATION_ERROR: 'Invalid input provided',
  AUTHENTICATION_ERROR: 'Authentication required',
  EXTERNAL_SERVICE_ERROR: 'External service unavailable',
} as const 
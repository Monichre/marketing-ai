// Brand Monitor Constants
export const CREDITS_PER_BRAND_ANALYSIS = 10

// Feature ID Constants  
export const FEATURE_ID_MESSAGES = 'messages'

// SSE Configuration
export const SSE_MAX_DURATION = 300000 // 5 minutes

// Error Messages
export const ERROR_MESSAGES = {
  INSUFFICIENT_CREDITS_BRAND_ANALYSIS: 'Not enough credits for brand analysis',
  COMPANY_INFO_REQUIRED: 'Company info required',
};

export const API_ENDPOINTS = {
  CHAT: '/api/chat',
  CHAT_FEEDBACK: '/api/chat/feedback',
  CREDITS: '/api/credits',
};

export const HTTP_METHODS = {
  GET: 'GET',
  POST: 'POST',
};

export const CONTENT_TYPES = {
  JSON: 'application/json',
};

export const ONE_MINUTE = 60_000;

export const CACHE_KEYS = {
  CONVERSATIONS: 'conversations',
  CREDITS: 'credits',
};

export const CREDITS_PER_MESSAGE = 1;
export const UI_LIMITS = { maxMessages: 100 };
export const ROLE_USER = 'user';
export const ROLE_ASSISTANT = 'assistant'; 
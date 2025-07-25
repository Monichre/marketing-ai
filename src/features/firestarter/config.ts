export const FIRESTARTER_CONFIG = {
  crawling: {
    defaultLimit: 10,
    maxLimit: process.env.NODE_ENV === 'development' ? 100 : 50,
    minLimit: 10,
    limitOptions: [10, 25, 50, 100],
  },
  search: {
    topK: 5,
    minScore: 0.7,
  },
  models: {
    default: 'gpt-4o',
    fallback: 'gpt-3.5-turbo',
  },
  ui: {
    maxMessageLength: 2000,
    streamingEnabled: true,
    chatHistoryLimit: 50,
  },
  api: {
    firecrawlBaseUrl: 'https://api.firecrawl.dev/v1',
    pollingInterval: 2000,
    maxPollingAttempts: 300, // 10 minutes max
  },
  storage: {
    namespace: 'firestarter',
    localStorageKey: 'firestarter_chatbots',
  },
} as const

export type FirestarterConfig = typeof FIRESTARTER_CONFIG 
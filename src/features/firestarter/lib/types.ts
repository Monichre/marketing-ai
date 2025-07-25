export interface Chatbot {
  id: string
  namespace: string
  url: string
  title: string
  favicon?: string
  status: 'crawling' | 'indexing' | 'ready' | 'error'
  crawlStats?: {
    pagesIndexed: number
    totalTokens: number
    crawlDuration?: number
  }
  createdAt: string
  lastUsed?: string
  jobId?: string
  error?: string
}

export interface ChatMessage {
  id: string
  role: 'user' | 'assistant' | 'system'
  content: string
  timestamp: string
}

export interface CrawlProgress {
  status: 'crawling' | 'completed' | 'failed'
  current: number
  total: number
  pagesProcessed: string[]
  creditsUsed?: number
}

export interface CreateChatbotRequest {
  url: string
  limit?: number
  scrapeOptions?: {
    formats?: ('markdown' | 'html' | 'links')[]
    onlyMainContent?: boolean
    waitFor?: number
  }
}

export interface QueryChatbotRequest {
  namespace?: string
  chatbotId?: string
  query?: string
  question?: string
  stream?: boolean
  temperature?: number
  maxTokens?: number
}

export interface SearchResult {
  id: string
  content: string
  score: number
  metadata: {
    title?: string
    url?: string
    description?: string
  }
}

export interface FirestarterError {
  code: 'API_KEY_MISSING' | 'INVALID_URL' | 'CRAWL_FAILED' | 'INDEXING_FAILED' | 'QUERY_FAILED'
  message: string
  details?: any
} 
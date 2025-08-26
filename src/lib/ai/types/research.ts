/**
 * Centralized research types for the Marketing AI platform
 * This file consolidates all research-related type definitions
 */

// Research Query and Results
export interface ResearchQuery {
  query: string;
  context?: Record<string, string>;
  maxResults?: number;
  scrapeContent?: boolean;
  filters?: {
    dateRange?: string;
    domains?: string[];
    excludeDomains?: string[];
  };
}

export interface SearchResult {
  url: string;
  title: string;
  description: string;
  markdown?: string;
  html?: string;
  links?: string[];
  metadata?: {
    title?: string;
    description?: string;
    keywords?: string;
    ogTitle?: string;
    ogDescription?: string;
    ogImage?: string;
    author?: string;
    publishedDate?: string;
    [key: string]: string | undefined;
  };
}

export interface ResearchResult {
  query: string;
  results: SearchResult[];
  totalFound: number;
  duration: number;
  provider: string;
  content?: string;
  sources?: Array<{
    url: string;
    title: string;
    content: string;
    relevance: number;
  }>;
  metadata?: {
    tokens?: number;
    duration?: number;
    searchQueries?: string[];
    pagesAnalyzed?: number;
  };
}

// Research Events (Consolidated from multiple locations)
export interface ResearchEvent {
  type: 'start' | 'thinking' | 'progress' | 'search' | 'scrape' | 'analysis' | 'tool_call' | 'tool_result' | 'response' | 'complete' | 'error';
  stage: string;
  data: Record<string, unknown>;
  timestamp: string | Date;
}

// Streaming Types
export interface StreamingEvent {
  type: 'start' | 'thinking' | 'tool_call' | 'tool_result' | 'response' | 'error' | 'complete';
  data?: unknown;
  timestamp: Date;
}

export interface StreamingResponse {
  subscribe: (callback: (event: StreamingEvent) => void) => void;
  unsubscribe: () => void;
  abort: () => void;
}
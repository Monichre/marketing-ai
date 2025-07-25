import Exa from 'exa-js';
import type { z } from 'zod';
import type {
  searchOptionsSchema,
  searchAndContentsOptionsSchema,
  getContentsOptionsSchema,
  findSimilarOptionsSchema,
  findSimilarAndContentsOptionsSchema,
  answerOptionsSchema,
} from '../agent-architecture/core/schema/exa';

// Type inference from schemas
type SearchOptions = z.infer<typeof searchOptionsSchema>;
type SearchAndContentsOptions = z.infer<typeof searchAndContentsOptionsSchema>;
type GetContentsOptions = z.infer<typeof getContentsOptionsSchema>;
type FindSimilarOptions = z.infer<typeof findSimilarOptionsSchema>;
type FindSimilarAndContentsOptions = z.infer<typeof findSimilarAndContentsOptionsSchema>;
type AnswerOptions = z.infer<typeof answerOptionsSchema>;

// Result types
export interface ExaResult {
  url: string;
  id: string;
  title?: string | null;
  score?: number;
  publishedDate?: string;
  author?: string;
  text?: string;
  highlights?: string[];
  highlightScores?: number[];
  summary?: string;
}

export interface ExaResponse {
  results: ExaResult[];
  autopromptString?: string;
}

export class ExaService {
  private app: Exa;

  constructor(apiKey: string) {
    this.app = new Exa(apiKey);
  }

  async search(options: SearchOptions): Promise<ExaResponse> {
    const maxRetries = 3;
    const baseDelay = 1000; // 1 second
    
    for (let attempt = 0; attempt < maxRetries; attempt++) {
      try {
        const { query, searchOptions } = options;
        const response = await this.app.search(query, searchOptions as any);
        
        return {
          results: response.results,
          autopromptString: response.autopromptString,
        };
      } catch (error) {
        const errorWithStatus = error as { statusCode?: number; message?: string };
        const isRetryableError = 
          errorWithStatus?.statusCode === 502 || 
          errorWithStatus?.statusCode === 503 || 
          errorWithStatus?.statusCode === 504 ||
          errorWithStatus?.statusCode === 429;
        
        if (isRetryableError && attempt < maxRetries - 1) {
          const delay = baseDelay * Math.pow(2, attempt);
          console.warn(`Exa search failed (attempt ${attempt + 1}/${maxRetries}), retrying in ${delay}ms...`);
          console.warn('Error:', errorWithStatus?.statusCode || errorWithStatus?.message);
          await new Promise(resolve => setTimeout(resolve, delay));
          continue;
        }
        
        console.error('Exa search error:', error);
        console.error('Query:', options.query);
        
        // Return empty results instead of throwing
        return {
          results: [],
          autopromptString: undefined,
        };
      }
    }
    
    return {
      results: [],
      autopromptString: undefined,
    };
  }

  async searchAndContents(options: SearchAndContentsOptions): Promise<ExaResponse> {
    const maxRetries = 3;
    const baseDelay = 1000;
    
    for (let attempt = 0; attempt < maxRetries; attempt++) {
      try {
        const { query, searchOptions, contentOptions } = options;
        
        const response = await this.app.searchAndContents(query, {
          ...searchOptions,
          ...contentOptions,
        } as any);
        
        return {
          results: response.results,
          autopromptString: response.autopromptString,
        };
      } catch (error) {
        const errorWithStatus = error as { statusCode?: number; message?: string };
        const isRetryableError = 
          errorWithStatus?.statusCode === 502 || 
          errorWithStatus?.statusCode === 503 || 
          errorWithStatus?.statusCode === 504 ||
          errorWithStatus?.statusCode === 429;
        
        if (isRetryableError && attempt < maxRetries - 1) {
          const delay = baseDelay * Math.pow(2, attempt);
          console.warn(`Exa searchAndContents failed (attempt ${attempt + 1}/${maxRetries}), retrying in ${delay}ms...`);
          console.warn('Error:', errorWithStatus?.statusCode || errorWithStatus?.message);
          await new Promise(resolve => setTimeout(resolve, delay));
          continue;
        }
        
        console.error('🚨 Exa API searchAndContents error:', {
          query: options.query,
          searchOptions: options.searchOptions,
          contentOptions: options.contentOptions,
          error: error instanceof Error ? error.message : error
        });

        // Return empty results instead of crashing
        return {
          results: [],
          autopromptString: undefined,
        };
      }
    }
    
    return {
      results: [],
      autopromptString: undefined,
    };
  }

  async searchWithMultipleQueries(
    queries: string[],
    options: {
      searchOptions?: any;
      contentOptions?: any;
    } = {}
  ): Promise<ExaResult[]> {
    const allResults: ExaResult[] = [];
    const seen = new Set<string>();

    for (const query of queries) {
      try {
        const searchOptions: SearchOptions = {
          query,
          searchOptions: options.searchOptions,
        };
        
        const response = await this.search(searchOptions);
        
        for (const result of response.results) {
          if (!seen.has(result.url)) {
            seen.add(result.url);
            allResults.push(result);
          }
        }
      } catch (error) {
        // Log but continue with other queries
        console.error(`Failed to search for query "${query}":`, error);
      }
    }

    return allResults;
  }

  async getContents(options: GetContentsOptions): Promise<ExaResponse> {
    const maxRetries = 3;
    const baseDelay = 1000;
    
    for (let attempt = 0; attempt < maxRetries; attempt++) {
      try {
        const { urls, contentOptions } = options;
        const response = await this.app.getContents(urls, contentOptions as any);
        
        return {
          results: response.results,
        };
      } catch (error) {
        const errorWithStatus = error as { statusCode?: number; message?: string };
        const isRetryableError = 
          errorWithStatus?.statusCode === 502 || 
          errorWithStatus?.statusCode === 503 || 
          errorWithStatus?.statusCode === 504 ||
          errorWithStatus?.statusCode === 429;
        
        if (isRetryableError && attempt < maxRetries - 1) {
          const delay = baseDelay * Math.pow(2, attempt);
          console.warn(`Exa getContents failed (attempt ${attempt + 1}/${maxRetries}), retrying in ${delay}ms...`);
          console.warn('Error:', errorWithStatus?.statusCode || errorWithStatus?.message);
          await new Promise(resolve => setTimeout(resolve, delay));
          continue;
        }
        
        console.error('Exa getContents error:', error);
        console.error('URLs:', options.urls);
        
        return {
          results: [],
        };
      }
    }
    
    return {
      results: [],
    };
  }

  async findSimilar(options: FindSimilarOptions): Promise<ExaResponse> {
    const maxRetries = 3;
    const baseDelay = 1000;
    
    for (let attempt = 0; attempt < maxRetries; attempt++) {
      try {
        const { url, searchOptions } = options;
        const response = await this.app.findSimilar(url, searchOptions as any);
        
        return {
          results: response.results,
          autopromptString: response.autopromptString,
        };
      } catch (error) {
        const errorWithStatus = error as { statusCode?: number; message?: string };
        const isRetryableError = 
          errorWithStatus?.statusCode === 502 || 
          errorWithStatus?.statusCode === 503 || 
          errorWithStatus?.statusCode === 504 ||
          errorWithStatus?.statusCode === 429;
        
        if (isRetryableError && attempt < maxRetries - 1) {
          const delay = baseDelay * Math.pow(2, attempt);
          console.warn(`Exa findSimilar failed (attempt ${attempt + 1}/${maxRetries}), retrying in ${delay}ms...`);
          console.warn('Error:', errorWithStatus?.statusCode || errorWithStatus?.message);
          await new Promise(resolve => setTimeout(resolve, delay));
          continue;
        }
        
        console.error('Exa findSimilar error:', error);
        console.error('URL:', options.url);
        
        return {
          results: [],
          autopromptString: undefined,
        };
      }
    }
    
    return {
      results: [],
      autopromptString: undefined,
    };
  }

  async findSimilarAndContents(options: FindSimilarAndContentsOptions): Promise<ExaResponse> {
    const maxRetries = 3;
    const baseDelay = 1000;
    
    for (let attempt = 0; attempt < maxRetries; attempt++) {
      try {
        const { url, searchOptions, contentOptions } = options;
        const response = await this.app.findSimilarAndContents(url, {
          ...searchOptions,
          ...contentOptions,
        } as any);
        
        return {
          results: response.results,
          autopromptString: response.autopromptString,
        };
      } catch (error) {
        const errorWithStatus = error as { statusCode?: number; message?: string };
        const isRetryableError = 
          errorWithStatus?.statusCode === 502 || 
          errorWithStatus?.statusCode === 503 || 
          errorWithStatus?.statusCode === 504 ||
          errorWithStatus?.statusCode === 429;
        
        if (isRetryableError && attempt < maxRetries - 1) {
          const delay = baseDelay * Math.pow(2, attempt);
          console.warn(`Exa findSimilarAndContents failed (attempt ${attempt + 1}/${maxRetries}), retrying in ${delay}ms...`);
          console.warn('Error:', errorWithStatus?.statusCode || errorWithStatus?.message);
          await new Promise(resolve => setTimeout(resolve, delay));
          continue;
        }
        
        console.error('Exa findSimilarAndContents error:', error);
        console.error('URL:', options.url);
        
        return {
          results: [],
          autopromptString: undefined,
        };
      }
    }
    
    return {
      results: [],
      autopromptString: undefined,
    };
  }

  async answer(options: AnswerOptions): Promise<string> {
    const maxRetries = 3;
    const baseDelay = 1000;
    
    for (let attempt = 0; attempt < maxRetries; attempt++) {
      try {
        const { query, searchOptions } = options;
        const response = await this.app.answer(query, searchOptions as any);
        
        // Handle both string and object responses from Exa
        return typeof response.answer === 'string' ? response.answer : JSON.stringify(response.answer);
      } catch (error) {
        const errorWithStatus = error as { statusCode?: number; message?: string };
        const isRetryableError = 
          errorWithStatus?.statusCode === 502 || 
          errorWithStatus?.statusCode === 503 || 
          errorWithStatus?.statusCode === 504 ||
          errorWithStatus?.statusCode === 429;
        
        if (isRetryableError && attempt < maxRetries - 1) {
          const delay = baseDelay * Math.pow(2, attempt);
          console.warn(`Exa answer failed (attempt ${attempt + 1}/${maxRetries}), retrying in ${delay}ms...`);
          console.warn('Error:', errorWithStatus?.statusCode || errorWithStatus?.message);
          await new Promise(resolve => setTimeout(resolve, delay));
          continue;
        }
        
        console.error('Exa answer error:', error);
        console.error('Query:', options.query);
        
        return '';
      }
    }
    
    return '';
  }
}

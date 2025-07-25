import { tavily } from "@tavily/core";

// Define types locally since import path is broken
interface TavilySearchOptions {
  maxResults?: number;
  searchDepth?: 'basic' | 'advanced';
  includeImages?: boolean;
  includeAnswer?: boolean;
  includeRawContent?: boolean;
  includeDomains?: string[];
  excludeDomains?: string[];
}

interface TavilySearchResult {
  title: string;
  url: string;
  content: string;
  score?: number;
  publishedDate?: string;
}

interface TavilySearchResponse {
  query: string;
  results: TavilySearchResult[];
  answer?: string;
  images?: string[];
  timestamp: string;
}

interface TavilySearchContextResponse {
  url: string;
  content: string;
}

interface TavilyExtractResponse {
  results: Array<{
    url: string;
    content: string;
  }>;
}

export class TavilyService {
  private client: any;
  private maxRetries: number = 3;
  private baseDelay: number = 1000;

  constructor(apiKey: string) {
    this.client = tavily({
      apiKey
    });
  }

  async search(
    query: string,
    options: TavilySearchOptions = {}
  ): Promise<TavilySearchResponse> {
    for (let attempt = 0; attempt < this.maxRetries; attempt++) {
      try {
        this.validateQuery(query);
        
        const response = await this.client.search(query, {
          maxResults: 5,
          ...options,
        });

        return {
          query,
          results: response.results || [],
          answer: response.answer,
          images: response.images,
          timestamp: new Date().toISOString(),
        };
      } catch (error) {
        const errorWithStatus = error as { statusCode?: number; message?: string };
        const isRetryableError = 
          errorWithStatus?.statusCode === 502 || 
          errorWithStatus?.statusCode === 503 || 
          errorWithStatus?.statusCode === 504 ||
          errorWithStatus?.statusCode === 429;
        
        if (isRetryableError && attempt < this.maxRetries - 1) {
          const delay = this.baseDelay * Math.pow(2, attempt);
          console.warn(`Tavily search failed (attempt ${attempt + 1}/${this.maxRetries}), retrying in ${delay}ms...`);
          console.warn('Error:', errorWithStatus?.statusCode || errorWithStatus?.message);
          await new Promise(resolve => setTimeout(resolve, delay));
          continue;
        }
        
        console.error('Tavily search error:', error);
        console.error('Query:', query);
        
        return {
          query,
          results: [],
          timestamp: new Date().toISOString(),
        };
      }
    }
    
    return {
      query,
      results: [],
      timestamp: new Date().toISOString(),
    };
  }

  async searchWithMultipleQueries(
    queries: string[],
    options: TavilySearchOptions = {}
  ): Promise<TavilySearchResult[]> {
    const allResults: TavilySearchResult[] = [];
    const seen = new Set<string>();

    for (const query of queries) {
      try {
        const response = await this.search(query, options);
        
        for (const result of response.results) {
          if (!seen.has(result.url)) {
            seen.add(result.url);
            allResults.push(result);
          }
        }
      } catch (error) {
        console.error(`Failed to search for query "${query}":`, error);
      }
    }

    return allResults;
  }

  async searchContext(
    query: string,
    options: TavilySearchOptions = {}
  ): Promise<TavilySearchContextResponse[]> {
    for (let attempt = 0; attempt < this.maxRetries; attempt++) {
      try {
        this.validateQuery(query);
        
        const result = await this.client.searchContext(query, options);

        if (!result) {
          return [];
        }

        // Handle potential JSON parsing issues
        try {
          const context = typeof result === 'string' ? JSON.parse(result) : result;
          return Array.isArray(context) ? context : [context];
        } catch (parseError) {
          console.warn('Failed to parse context result:', parseError);
          return [];
        }
      } catch (error) {
        const errorWithStatus = error as { statusCode?: number; message?: string };
        const isRetryableError = 
          errorWithStatus?.statusCode === 502 || 
          errorWithStatus?.statusCode === 503 || 
          errorWithStatus?.statusCode === 504 ||
          errorWithStatus?.statusCode === 429;
        
        if (isRetryableError && attempt < this.maxRetries - 1) {
          const delay = this.baseDelay * Math.pow(2, attempt);
          console.warn(`Tavily searchContext failed (attempt ${attempt + 1}/${this.maxRetries}), retrying in ${delay}ms...`);
          console.warn('Error:', errorWithStatus?.statusCode || errorWithStatus?.message);
          await new Promise(resolve => setTimeout(resolve, delay));
          continue;
        }
        
        console.error('Tavily searchContext error:', error);
        console.error('Query:', query);
        
        return [];
      }
    }
    
    return [];
  }

  async searchQNA(
    query: string,
    options: TavilySearchOptions = {}
  ): Promise<string> {
    for (let attempt = 0; attempt < this.maxRetries; attempt++) {
      try {
        this.validateQuery(query);
        
        const answer = await this.client.searchQNA(query, {
          searchDepth: options.searchDepth ?? "basic",
          ...options,
        });

        return answer || "No definitive answer could be found.";
      } catch (error) {
        const errorWithStatus = error as { statusCode?: number; message?: string };
        const isRetryableError = 
          errorWithStatus?.statusCode === 502 || 
          errorWithStatus?.statusCode === 503 || 
          errorWithStatus?.statusCode === 504 ||
          errorWithStatus?.statusCode === 429;
        
        if (isRetryableError && attempt < this.maxRetries - 1) {
          const delay = this.baseDelay * Math.pow(2, attempt);
          console.warn(`Tavily searchQNA failed (attempt ${attempt + 1}/${this.maxRetries}), retrying in ${delay}ms...`);
          console.warn('Error:', errorWithStatus?.statusCode || errorWithStatus?.message);
          await new Promise(resolve => setTimeout(resolve, delay));
          continue;
        }
        
        console.error('Tavily searchQNA error:', error);
        console.error('Query:', query);
        
        return "No definitive answer could be found.";
      }
    }
    
    return "No definitive answer could be found.";
  }

  async extract(urls: string[]): Promise<TavilyExtractResponse> {
    if (!urls || urls.length === 0) {
      return { results: [] };
    }

    for (let attempt = 0; attempt < this.maxRetries; attempt++) {
      try {
        const response = await this.client.extract(urls);
        return response || { results: [] };
      } catch (error) {
        const errorWithStatus = error as { statusCode?: number; message?: string };
        const isRetryableError = 
          errorWithStatus?.statusCode === 502 || 
          errorWithStatus?.statusCode === 503 || 
          errorWithStatus?.statusCode === 504 ||
          errorWithStatus?.statusCode === 429;
        
        if (isRetryableError && attempt < this.maxRetries - 1) {
          const delay = this.baseDelay * Math.pow(2, attempt);
          console.warn(`Tavily extract failed (attempt ${attempt + 1}/${this.maxRetries}), retrying in ${delay}ms...`);
          console.warn('Error:', errorWithStatus?.statusCode || errorWithStatus?.message);
          await new Promise(resolve => setTimeout(resolve, delay));
          continue;
        }
        
        console.error('Tavily extract error:', error);
        console.error('URLs:', urls);
        
        return { results: [] };
      }
    }
    
    return { results: [] };
  }

  private validateQuery(query: string): void {
    if (!query || !query.trim()) {
      throw new Error('Query cannot be empty');
    }

    if (query.length > 500) {
      throw new Error('Query is too long. Maximum 500 characters allowed.');
    }
  }
}

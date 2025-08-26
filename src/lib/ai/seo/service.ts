import { createAnthropic } from "@ai-sdk/anthropic";
import { createOpenAI } from "@ai-sdk/openai";
import { generateObject } from "ai";
import { z } from "zod";
import { createPrompt } from './prompt';

// Define schema for expected input and output data
const SEODiffSchema = z.object({
  originalData: z.object({
    title: z.string(),
    metaDescription: z.string(),
    keywords: z.string(),
    headings: z.record(z.string(), z.array(z.string())),
  }),
  improvedData: z.object({
    title: z.string(),
    metaDescription: z.string(),
    keywords: z.string(),
    headings: z.record(z.string(), z.array(z.string())),
  }),
});

interface SEOData {
  title: string;
  metaDescription: string;
  keywords: string;
  headings: Record<string, string[]>;
}

interface SEOGenerationOptions {
  seoFeedback?: string;
  allSeoData: SEOData[];
}

export class SEOService {
  private anthropicClient: any;
  private openaiClient: any;
  private maxRetries: number = 3;
  private baseDelay: number = 1000;

  constructor(anthropicApiKey?: string, openaiApiKey?: string) {
    this.anthropicClient = anthropicApiKey 
      ? createAnthropic({ apiKey: anthropicApiKey })
      : null;
    
    this.openaiClient = openaiApiKey
      ? createOpenAI({ apiKey: openaiApiKey })
      : null;
  }

  async generateImprovedSEO(options: SEOGenerationOptions): Promise<{ originalData: SEOData; improvedData: SEOData }> {
    const maxRetries = this.maxRetries;
    const baseDelay = this.baseDelay;
    
    for (let attempt = 0; attempt < maxRetries; attempt++) {
      try {
        const { seoFeedback, allSeoData } = options;
        
        if (!allSeoData || !allSeoData.length) {
          throw new Error('SEO data is required');
        }

        const { title, metaDescription, keywords, headings } = allSeoData[0];

        // Filter headings to remove empty entries
        const filteredHeadings = this.removeEmptyHeadings(headings);

        // Prepare original data for AI processing
        const originalData: SEOData = {
          title: title.trim(),
          metaDescription: metaDescription.trim(),
          keywords: (keywords || "").trim(),
          headings: filteredHeadings,
        };

        // Define schema for the expected LLM output
        const schema = z.object({
          title: z.string().describe("The improved title of the webpage."),
          metaDescription: z
            .string()
            .describe("The improved meta description of the webpage."),
          keywords: z.string().describe("The improved keywords for the webpage."),
          headings: z
            .record(z.string(), z.array(z.string()))
            .describe("The improved headings of the webpage.")
            .optional(),
        });

        // Generate the prompt
        const prompt = createPrompt(originalData);

        if (!this.anthropicClient) {
          throw new Error('Anthropic API key not configured');
        }

        // Generate improved data using the AI model
        const { object: improvedData } = await generateObject({
          model: this.anthropicClient("claude-3-5-sonnet-20241022"),
          schema,
          prompt,
        });

        return { 
          originalData, 
          improvedData: improvedData as SEOData 
        };
      } catch (error) {
        const errorWithStatus = error as { statusCode?: number; message?: string };
        const isRetryableError = 
          errorWithStatus?.statusCode === 502 || 
          errorWithStatus?.statusCode === 503 || 
          errorWithStatus?.statusCode === 504 ||
          errorWithStatus?.statusCode === 429 ||
          errorWithStatus?.message?.includes('rate limit') ||
          errorWithStatus?.message?.includes('timeout');
        
        if (isRetryableError && attempt < maxRetries - 1) {
          const delay = baseDelay * Math.pow(2, attempt);
          console.warn(`SEO generation failed (attempt ${attempt + 1}/${maxRetries}), retrying in ${delay}ms...`);
          console.warn('Error:', errorWithStatus?.statusCode || errorWithStatus?.message);
          await new Promise(resolve => setTimeout(resolve, delay));
          continue;
        }
        
        console.error('SEO generation error:', error);
        console.error('Options:', options);
        
        // Return fallback data instead of throwing
        const fallbackData: SEOData = {
          title: options.allSeoData[0]?.title || 'Untitled',
          metaDescription: options.allSeoData[0]?.metaDescription || 'No description available',
          keywords: options.allSeoData[0]?.keywords || '',
          headings: options.allSeoData[0]?.headings || {},
        };
        
        return { 
          originalData: fallbackData, 
          improvedData: fallbackData 
        };
      }
    }
    
    // Final fallback
    const fallbackData: SEOData = {
      title: options.allSeoData[0]?.title || 'Untitled',
      metaDescription: options.allSeoData[0]?.metaDescription || 'No description available',
      keywords: options.allSeoData[0]?.keywords || '',
      headings: options.allSeoData[0]?.headings || {},
    };
    
    return { 
      originalData: fallbackData, 
      improvedData: fallbackData 
    };
  }

  async generateBulkSEOImprovements(
    seoDataArray: SEOData[],
    options: { seoFeedback?: string } = {}
  ): Promise<Array<{ originalData: SEOData; improvedData: SEOData }>> {
    const results: Array<{ originalData: SEOData; improvedData: SEOData }> = [];
    
    for (const seoData of seoDataArray) {
      try {
        const result = await this.generateImprovedSEO({
          seoFeedback: options.seoFeedback,
          allSeoData: [seoData]
        });
        results.push(result);
      } catch (error) {
        console.error(`Failed to generate SEO improvements for:`, seoData);
        // Add fallback result
        results.push({
          originalData: seoData,
          improvedData: seoData
        });
      }
    }
    
    return results;
  }

  private removeEmptyHeadings(headings: Record<string, string[]>): Record<string, string[]> {
    const filtered: Record<string, string[]> = {};
    
    for (const [key, value] of Object.entries(headings)) {
      if (Array.isArray(value) && value.length > 0) {
        filtered[key] = value.filter(heading => heading && heading.trim());
      }
    }
    
    return filtered;
  }
}

// Legacy function for backward compatibility
export const generateImprovedSEO = async (options: SEOGenerationOptions) => {
  const service = new SEOService(
    process.env.ANTHROPIC_API_KEY,
    process.env.OPENAI_API_KEY
  );
  return service.generateImprovedSEO(options);
};

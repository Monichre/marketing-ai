"use server";

import { z } from "zod";
import { createServerAction, ActionContext, ServerActionConfig, commonSchemas } from "./base";
import { generateText, generateObject, streamText, streamObject } from "ai";
import { openai } from "ai/openai";
import { createStreamableValue } from "ai/rsc";

// AI SDK integration utilities
export interface AIConfig {
  model?: string;
  temperature?: number;
  maxTokens?: number;
  systemPrompt?: string;
}

export interface AIResponse<T = any> {
  content: T;
  tokensUsed: {
    prompt: number;
    completion: number;
    total: number;
  };
  finishReason?: string;
}

// Default AI configuration
const DEFAULT_AI_CONFIG: Required<AIConfig> = {
  model: "gpt-4o-mini",
  temperature: 0.7,
  maxTokens: 2000,
  systemPrompt: "You are a helpful assistant.",
};

// AI text generation middleware
export function withAITextGeneration<TInput>(
  schema: z.ZodSchema<TInput>,
  handler: (input: TInput, context: ActionContext, aiConfig: AIConfig) => Promise<{
    prompt: string;
    aiConfig?: Partial<AIConfig>;
  }>
) {
  return createServerAction({
    schema,
    handler: async (input, context) => {
      const { prompt, aiConfig = {} } = await handler(input, context, DEFAULT_AI_CONFIG);
      const config = { ...DEFAULT_AI_CONFIG, ...aiConfig };

      const result = await generateText({
        model: openai(config.model),
        temperature: config.temperature,
        maxTokens: config.maxTokens,
        system: config.systemPrompt,
        prompt,
      });

      return {
        content: result.text,
        tokensUsed: {
          prompt: result.usage.promptTokens,
          completion: result.usage.completionTokens,
          total: result.usage.totalTokens,
        },
        finishReason: result.finishReason,
      } as AIResponse<string>;
    },
    rateLimit: { key: "api:ai-generation" },
  });
}

// AI structured object generation middleware
export function withAIObjectGeneration<TInput, TOutput>(
  inputSchema: z.ZodSchema<TInput>,
  outputSchema: z.ZodSchema<TOutput>,
  handler: (input: TInput, context: ActionContext, aiConfig: AIConfig) => Promise<{
    prompt: string;
    aiConfig?: Partial<AIConfig>;
  }>
) {
  return createServerAction({
    schema: inputSchema,
    handler: async (input, context) => {
      const { prompt, aiConfig = {} } = await handler(input, context, DEFAULT_AI_CONFIG);
      const config = { ...DEFAULT_AI_CONFIG, ...aiConfig };

      const result = await generateObject({
        model: openai(config.model),
        temperature: config.temperature,
        maxTokens: config.maxTokens,
        system: config.systemPrompt,
        prompt,
        schema: outputSchema,
      });

      return {
        content: result.object,
        tokensUsed: {
          prompt: result.usage.promptTokens,
          completion: result.usage.completionTokens,
          total: result.usage.totalTokens,
        },
        finishReason: result.finishReason,
      } as AIResponse<TOutput>;
    },
    rateLimit: { key: "api:ai-generation" },
  });
}

// File processing middleware
export interface FileProcessingResult {
  fileName: string;
  fileSize: number;
  fileType: string;
  processedData?: any;
  hash?: string;
}

export function withFileProcessing<TInput extends { file: File }>(
  schema: z.ZodSchema<TInput>,
  processor: (file: File, input: TInput, context: ActionContext) => Promise<any>,
  options?: {
    maxSize?: number;
    allowedTypes?: string[];
    generateHash?: boolean;
  }
) {
  return createServerAction({
    schema,
    handler: async (input, context) => {
      const { file } = input;
      const opts = {
        maxSize: 10 * 1024 * 1024, // 10MB default
        allowedTypes: [],
        generateHash: false,
        ...options,
      };

      // Validate file size
      if (file.size > opts.maxSize) {
        throw new Error(`File size exceeds maximum allowed size of ${opts.maxSize} bytes`);
      }

      // Validate file type
      if (opts.allowedTypes.length > 0 && !opts.allowedTypes.includes(file.type)) {
        throw new Error(`File type ${file.type} is not allowed`);
      }

      // Generate hash if requested
      let hash: string | undefined;
      if (opts.generateHash) {
        const arrayBuffer = await file.arrayBuffer();
        const hashBuffer = await crypto.subtle.digest('SHA-256', arrayBuffer);
        hash = Array.from(new Uint8Array(hashBuffer))
          .map(b => b.toString(16).padStart(2, '0'))
          .join('');
      }

      // Process file
      const processedData = await processor(file, input, context);

      return {
        fileName: file.name,
        fileSize: file.size,
        fileType: file.type,
        processedData,
        hash,
      } as FileProcessingResult;
    },
    rateLimit: { key: "api:file-processing" },
  });
}

// Database operation middleware (using Supabase pattern from existing code)
export function withDatabaseOperation<TInput, TOutput>(
  schema: z.ZodSchema<TInput>,
  operation: (input: TInput, context: ActionContext) => Promise<TOutput>
) {
  return createServerAction({
    schema,
    handler: async (input, context) => {
      try {
        return await operation(input, context);
      } catch (error) {
        // Handle common database errors
        if (error instanceof Error) {
          if (error.message.includes("duplicate key")) {
            throw new Error("Record already exists");
          }
          if (error.message.includes("not found")) {
            throw new Error("Record not found");
          }
          if (error.message.includes("foreign key")) {
            throw new Error("Invalid reference");
          }
        }
        throw error;
      }
    },
    rateLimit: { key: "api:database" },
  });
}

// Streaming response middleware
export function withStreamingResponse<TInput>(
  schema: z.ZodSchema<TInput>,
  handler: (input: TInput, context: ActionContext) => AsyncGenerator<any, void, unknown>
) {
  return createServerAction({
    schema,
    handler: async (input, context) => {
      const stream = createStreamableValue();
      
      (async () => {
        try {
          for await (const chunk of handler(input, context)) {
            stream.update(chunk);
          }
          stream.done();
        } catch (error) {
          stream.error(error);
        }
      })();

      return { stream: stream.value };
    },
    rateLimit: { key: "api:streaming" },
  });
}

// Batch processing middleware
export function withBatchProcessing<TInput, TItem, TOutput>(
  schema: z.ZodSchema<TInput & { items: TItem[] }>,
  processor: (item: TItem, index: number, context: ActionContext) => Promise<TOutput>,
  options?: {
    maxBatchSize?: number;
    parallel?: boolean;
  }
) {
  return createServerAction({
    schema,
    handler: async (input, context) => {
      const { items, ...restInput } = input;
      const opts = {
        maxBatchSize: 100,
        parallel: true,
        ...options,
      };

      if (items.length > opts.maxBatchSize) {
        throw new Error(`Batch size exceeds maximum allowed size of ${opts.maxBatchSize}`);
      }

      const results: (TOutput | { error: string })[] = [];

      if (opts.parallel) {
        // Process items in parallel
        const promises = items.map(async (item, index) => {
          try {
            return await processor(item, index, context);
          } catch (error) {
            return { error: error instanceof Error ? error.message : "Unknown error" };
          }
        });
        results.push(...await Promise.all(promises));
      } else {
        // Process items sequentially
        for (let i = 0; i < items.length; i++) {
          try {
            const result = await processor(items[i], i, context);
            results.push(result);
          } catch (error) {
            results.push({ error: error instanceof Error ? error.message : "Unknown error" });
          }
        }
      }

      return {
        results,
        totalProcessed: items.length,
        successCount: results.filter(r => !('error' in r)).length,
        errorCount: results.filter(r => 'error' in r).length,
      };
    },
    rateLimit: { key: "api:batch-processing" },
  });
}

// Common action patterns
export const actionPatterns = {
  // URL processing action
  urlProcessor: <TOutput>(
    processor: (url: string, context: ActionContext) => Promise<TOutput>
  ) => createServerAction({
    schema: z.object({ url: commonSchemas.url }),
    handler: async ({ url }, context) => processor(url, context),
    rateLimit: { key: "api:url-processing" },
  }),

  // Text processing action
  textProcessor: <TOutput>(
    processor: (text: string, context: ActionContext) => Promise<TOutput>
  ) => createServerAction({
    schema: z.object({ text: commonSchemas.nonEmptyString }),
    handler: async ({ text }, context) => processor(text, context),
    rateLimit: { key: "api:text-processing" },
  }),

  // Form data processor
  formDataProcessor: <TOutput>(
    schema: z.ZodSchema<any>,
    processor: (data: any, context: ActionContext) => Promise<TOutput>
  ) => createServerAction({
    schema,
    handler: processor,
    rateLimit: { key: "api:form-processing" },
  }),
};
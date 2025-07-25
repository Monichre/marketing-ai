// TypeScript decorators for server actions
// Note: This file provides decorator-like functionality using higher-order functions
// since TypeScript decorators have limited support in current Next.js environments

import { z } from "zod";
import { createServerAction, ActionContext, ServerActionConfig } from "./base";
import { getRateLimiter } from "../services/rate-limiting";
import { RATE_LIMIT_CONFIGS } from "../services/rate-limiting/config";

// Higher-order function that adds authentication requirement
export function requireAuth<TInput, TOutput>(
  actionFn: (config: ServerActionConfig<TInput, TOutput>) => ReturnType<typeof createServerAction>
) {
  return (config: ServerActionConfig<TInput, TOutput>) => {
    return actionFn({
      ...config,
      requireAuth: true,
    });
  };
}

// Higher-order function that adds rate limiting
export function withRateLimit<TInput, TOutput>(
  rateLimitKey: string,
  identifierFn?: (context: ActionContext) => string
) {
  return (
    actionFn: (config: ServerActionConfig<TInput, TOutput>) => ReturnType<typeof createServerAction>
  ) => {
    return (config: ServerActionConfig<TInput, TOutput>) => {
      return actionFn({
        ...config,
        rateLimit: {
          key: rateLimitKey,
          identifier: identifierFn,
        },
      });
    };
  };
}

// Higher-order function that adds logging
export function withLogging<TInput, TOutput>(
  logLevel: 'info' | 'warn' | 'error' = 'info'
) {
  return (
    actionFn: (config: ServerActionConfig<TInput, TOutput>) => ReturnType<typeof createServerAction>
  ) => {
    return (config: ServerActionConfig<TInput, TOutput>) => {
      const originalHandler = config.handler;
      
      return actionFn({
        ...config,
        handler: async (input: TInput, context: ActionContext) => {
          const startTime = Date.now();
          
          console.log(`[${logLevel.toUpperCase()}] Server action started:`, {
            requestId: context.requestId,
            action: config.description || 'unnamed',
            ip: context.ip,
            userAgent: context.userAgent,
          });

          try {
            const result = await originalHandler(input, context);
            const duration = Date.now() - startTime;
            
            console.log(`[${logLevel.toUpperCase()}] Server action completed:`, {
              requestId: context.requestId,
              duration: `${duration}ms`,
              success: true,
            });

            return result;
          } catch (error) {
            const duration = Date.now() - startTime;
            
            console.error(`[ERROR] Server action failed:`, {
              requestId: context.requestId,
              duration: `${duration}ms`,
              error: error instanceof Error ? error.message : 'Unknown error',
            });

            throw error;
          }
        },
      });
    };
  };
}

// Higher-order function that adds request/response sanitization
export function withSanitization<TInput, TOutput>(
  options?: {
    sanitizeInput?: (input: TInput) => TInput;
    sanitizeOutput?: (output: TOutput) => TOutput;
    removePasswords?: boolean;
    removeTokens?: boolean;
  }
) {
  return (
    actionFn: (config: ServerActionConfig<TInput, TOutput>) => ReturnType<typeof createServerAction>
  ) => {
    return (config: ServerActionConfig<TInput, TOutput>) => {
      const originalHandler = config.handler;
      const opts = {
        removePasswords: true,
        removeTokens: true,
        ...options,
      };
      
      // Default sanitization function
      const defaultSanitize = (obj: any): any => {
        if (!obj || typeof obj !== 'object') return obj;
        
        const sanitized = { ...obj };
        
        // Remove sensitive fields
        if (opts.removePasswords) {
          ['password', 'pwd', 'secret', 'key'].forEach(field => {
            if (field in sanitized) {
              sanitized[field] = '[REDACTED]';
            }
          });
        }
        
        if (opts.removeTokens) {
          ['token', 'auth', 'authorization', 'bearer'].forEach(field => {
            if (field in sanitized) {
              sanitized[field] = '[REDACTED]';
            }
          });
        }
        
        return sanitized;
      };

      return actionFn({
        ...config,
        handler: async (input: TInput, context: ActionContext) => {
          // Sanitize input if custom function provided
          const sanitizedInput = opts.sanitizeInput 
            ? opts.sanitizeInput(input)
            : defaultSanitize(input);

          const result = await originalHandler(sanitizedInput, context);

          // Sanitize output if custom function provided
          const sanitizedOutput = opts.sanitizeOutput
            ? opts.sanitizeOutput(result)
            : defaultSanitize(result);

          return sanitizedOutput;
        },
      });
    };
  };
}

// Higher-order function that adds caching
export function withCaching<TInput, TOutput>(
  options: {
    keyGenerator: (input: TInput, context: ActionContext) => string;
    ttl: number; // Time to live in milliseconds
    storage?: Map<string, { data: TOutput; expires: number }>; // Optional custom storage
  }
) {
  // Default in-memory cache (in production, use Redis or similar)
  const defaultCache = new Map<string, { data: TOutput; expires: number }>();
  const cache = options.storage || defaultCache;

  return (
    actionFn: (config: ServerActionConfig<TInput, TOutput>) => ReturnType<typeof createServerAction>
  ) => {
    return (config: ServerActionConfig<TInput, TOutput>) => {
      const originalHandler = config.handler;

      return actionFn({
        ...config,
        handler: async (input: TInput, context: ActionContext) => {
          const cacheKey = options.keyGenerator(input, context);
          const now = Date.now();

          // Check cache
          const cached = cache.get(cacheKey);
          if (cached && cached.expires > now) {
            console.log(`Cache hit for key: ${cacheKey}`);
            return cached.data;
          }

          // Execute original handler
          const result = await originalHandler(input, context);

          // Store in cache
          cache.set(cacheKey, {
            data: result,
            expires: now + options.ttl,
          });

          console.log(`Cache miss for key: ${cacheKey}, stored result`);
          return result;
        },
      });
    };
  };
}

// Higher-order function that adds retry logic
export function withRetry<TInput, TOutput>(
  options: {
    maxAttempts: number;
    backoffMs: number;
    retryCondition?: (error: Error) => boolean;
  }
) {
  return (
    actionFn: (config: ServerActionConfig<TInput, TOutput>) => ReturnType<typeof createServerAction>
  ) => {
    return (config: ServerActionConfig<TInput, TOutput>) => {
      const originalHandler = config.handler;
      
      const defaultRetryCondition = (error: Error) => {
        // Retry on network errors and rate limits
        return error.message.includes('ECONNREFUSED') ||
               error.message.includes('ETIMEDOUT') ||
               error.message.includes('429');
      };

      return actionFn({
        ...config,
        handler: async (input: TInput, context: ActionContext) => {
          let lastError: Error;
          const retryCondition = options.retryCondition || defaultRetryCondition;

          for (let attempt = 1; attempt <= options.maxAttempts; attempt++) {
            try {
              return await originalHandler(input, context);
            } catch (error) {
              lastError = error instanceof Error ? error : new Error('Unknown error');
              
              // If this is the last attempt or error shouldn't be retried, throw
              if (attempt === options.maxAttempts || !retryCondition(lastError)) {
                throw lastError;
              }

              // Wait before retrying with exponential backoff
              const delay = options.backoffMs * Math.pow(2, attempt - 1);
              console.log(`Attempt ${attempt} failed, retrying in ${delay}ms:`, lastError.message);
              await new Promise(resolve => setTimeout(resolve, delay));
            }
          }

          throw lastError!;
        },
      });
    };
  };
}

// Composition helper for chaining decorators
export function compose<TInput, TOutput>(
  ...decorators: Array<(
    actionFn: (config: ServerActionConfig<TInput, TOutput>) => ReturnType<typeof createServerAction>
  ) => (config: ServerActionConfig<TInput, TOutput>) => ReturnType<typeof createServerAction>>
) {
  return (actionFn: (config: ServerActionConfig<TInput, TOutput>) => ReturnType<typeof createServerAction>) => {
    return decorators.reduceRight((acc, decorator) => decorator(acc), actionFn);
  };
}

// Pre-composed common patterns
export const commonPatterns = {
  // Authenticated action with logging
  authenticatedAction: <TInput, TOutput>() => 
    compose<TInput, TOutput>(
      withLogging('info'),
      requireAuth,
      withSanitization()
    )(createServerAction),

  // Rate limited public action
  rateLimitedAction: <TInput, TOutput>(rateLimitKey: string = 'api:default') =>
    compose<TInput, TOutput>(
      withLogging('info'),
      withRateLimit(rateLimitKey),
      withSanitization()
    )(createServerAction),

  // Cached action with retry
  cachedAction: <TInput, TOutput>(
    cacheOptions: Parameters<typeof withCaching<TInput, TOutput>>[0],
    retryOptions?: Parameters<typeof withRetry<TInput, TOutput>>[0]
  ) => {
    const decorators = [
      withLogging('info'),
      withCaching(cacheOptions),
      withSanitization(),
    ];
    
    if (retryOptions) {
      decorators.push(withRetry(retryOptions));
    }
    
    return compose<TInput, TOutput>(...decorators)(createServerAction);
  },

  // Heavy processing action with all safeguards
  heavyProcessingAction: <TInput, TOutput>(rateLimitKey: string = 'api:heavy-processing') =>
    compose<TInput, TOutput>(
      withLogging('info'),
      withRateLimit(rateLimitKey),
      withRetry({
        maxAttempts: 3,
        backoffMs: 1000,
      }),
      withSanitization()
    )(createServerAction),
};
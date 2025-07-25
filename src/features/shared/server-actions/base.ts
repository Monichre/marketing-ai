"use server";

import { z, ZodSchema } from "zod";
import { getRateLimiter } from "../services/rate-limiting";
import { RATE_LIMIT_CONFIGS } from "../services/rate-limiting/config";
import { headers } from "next/headers";

// Standard action response format
export interface ActionResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  metadata?: {
    executionTime?: number;
    tokensUsed?: number;
    rateLimitInfo?: {
      remaining: number;
      resetTime: number;
    };
  };
}

// Action context passed to handlers
export interface ActionContext {
  userId?: string;
  userAgent?: string;
  ip?: string;
  requestId: string;
  startTime: number;
}

// Rate limiting configuration
export interface RateLimitConfig {
  key: string; // Key from RATE_LIMIT_CONFIGS
  identifier?: (context: ActionContext) => string; // Custom identifier function
}

// Server action configuration
export interface ServerActionConfig<TInput, TOutput> {
  schema: ZodSchema<TInput>;
  handler: (input: TInput, context: ActionContext) => Promise<TOutput>;
  rateLimit?: RateLimitConfig;
  requireAuth?: boolean;
  description?: string;
}

// Performance monitoring utility
class PerformanceTracker {
  private startTime: number;
  private checkpoints: { [key: string]: number } = {};

  constructor() {
    this.startTime = Date.now();
  }

  checkpoint(name: string): void {
    this.checkpoints[name] = Date.now();
  }

  getExecutionTime(): number {
    return Date.now() - this.startTime;
  }

  getCheckpointTime(name: string): number | undefined {
    const checkpointTime = this.checkpoints[name];
    return checkpointTime ? checkpointTime - this.startTime : undefined;
  }
}

// Extract client IP from headers
function getClientIP(): string {
  const headersList = headers();
  return (
    headersList.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    headersList.get("x-real-ip") ||
    headersList.get("cf-connecting-ip") ||
    "unknown"
  );
}

// Generate unique request ID
function generateRequestId(): string {
  return `req_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

// Create action context
function createActionContext(): ActionContext {
  const headersList = headers();
  return {
    userAgent: headersList.get("user-agent") || "unknown",
    ip: getClientIP(),
    requestId: generateRequestId(),
    startTime: Date.now(),
  };
}

// Apply rate limiting
async function applyRateLimit(
  rateLimitConfig: RateLimitConfig,
  context: ActionContext
): Promise<{ success: boolean; remaining?: number; resetTime?: number; error?: string }> {
  try {
    const rateLimiter = getRateLimiter();
    const config = RATE_LIMIT_CONFIGS[rateLimitConfig.key];
    
    if (!config) {
      console.warn(`Rate limit config not found for key: ${rateLimitConfig.key}`);
      return { success: true }; // Allow if config missing
    }

    // Determine identifier (IP by default, custom function if provided)
    const identifier = rateLimitConfig.identifier 
      ? rateLimitConfig.identifier(context)
      : context.ip;

    const result = await rateLimiter.check(identifier, config);
    
    return {
      success: result.success,
      remaining: result.remaining,
      resetTime: result.reset,
      error: result.success ? undefined : "Rate limit exceeded"
    };
  } catch (error) {
    console.error("Rate limiting error:", error);
    return { success: true }; // Graceful degradation
  }
}

// Main server action creator
export function createServerAction<TInput, TOutput>(
  config: ServerActionConfig<TInput, TOutput>
) {
  return async (rawInput: unknown): Promise<ActionResponse<TOutput>> => {
    const tracker = new PerformanceTracker();
    const context = createActionContext();
    
    try {
      // Input validation
      tracker.checkpoint("validation_start");
      const validationResult = config.schema.safeParse(rawInput);
      
      if (!validationResult.success) {
        return {
          success: false,
          error: `Validation failed: ${validationResult.error.errors
            .map(e => `${e.path.join(".")}: ${e.message}`)
            .join(", ")}`,
          metadata: {
            executionTime: tracker.getExecutionTime(),
          },
        };
      }
      
      tracker.checkpoint("validation_complete");
      const input = validationResult.data;

      // Rate limiting
      if (config.rateLimit) {
        tracker.checkpoint("rate_limit_start");
        const rateLimitResult = await applyRateLimit(config.rateLimit, context);
        tracker.checkpoint("rate_limit_complete");
        
        if (!rateLimitResult.success) {
          return {
            success: false,
            error: rateLimitResult.error || "Rate limit exceeded",
            metadata: {
              executionTime: tracker.getExecutionTime(),
              rateLimitInfo: {
                remaining: rateLimitResult.remaining || 0,
                resetTime: rateLimitResult.resetTime || Date.now() + 3600000,
              },
            },
          };
        }
      }

      // Authentication check (placeholder - implement based on your auth system)
      if (config.requireAuth) {
        tracker.checkpoint("auth_start");
        // TODO: Implement authentication check
        // const authResult = await checkAuthentication(context);
        // if (!authResult.success) {
        //   return {
        //     success: false,
        //     error: "Authentication required",
        //     metadata: { executionTime: tracker.getExecutionTime() }
        //   };
        // }
        // context.userId = authResult.userId;
        tracker.checkpoint("auth_complete");
      }

      // Execute handler
      tracker.checkpoint("handler_start");
      const result = await config.handler(input, context);
      tracker.checkpoint("handler_complete");

      return {
        success: true,
        data: result,
        metadata: {
          executionTime: tracker.getExecutionTime(),
        },
      };

    } catch (error) {
      console.error(`Server action error [${context.requestId}]:`, error);
      
      // Classify error types for better user experience
      let errorMessage = "An unexpected error occurred";
      
      if (error instanceof Error) {
        // Handle specific error types
        if (error.message.includes("ECONNREFUSED") || error.message.includes("network")) {
          errorMessage = "Network error - please try again later";
        } else if (error.message.includes("rate limit") || error.message.includes("429")) {
          errorMessage = "Rate limit exceeded - please try again later";
        } else if (error.message.includes("unauthorized") || error.message.includes("401")) {
          errorMessage = "Authentication required";
        } else if (error.message.includes("forbidden") || error.message.includes("403")) {
          errorMessage = "Access denied";
        } else {
          // Include actual error message for development
          errorMessage = process.env.NODE_ENV === "development" 
            ? error.message 
            : "An unexpected error occurred";
        }
      }

      return {
        success: false,
        error: errorMessage,
        metadata: {
          executionTime: tracker.getExecutionTime(),
        },
      };
    }
  };
}

// Utility function for FormData handling
export function parseFormData(formData: FormData): Record<string, any> {
  const data: Record<string, any> = {};
  
  for (const [key, value] of formData.entries()) {
    if (value instanceof File) {
      data[key] = value;
    } else {
      // Handle multiple values for same key
      if (key in data) {
        if (Array.isArray(data[key])) {
          data[key].push(value);
        } else {
          data[key] = [data[key], value];
        }
      } else {
        data[key] = value;
      }
    }
  }
  
  return data;
}

// Common validation schemas
export const commonSchemas = {
  // URL with auto-protocol addition
  url: z.string().transform((url) => {
    if (!url.startsWith("http://") && !url.startsWith("https://")) {
      return `https://${url}`;
    }
    return url;
  }).refine((url) => {
    try {
      new URL(url);
      return true;
    } catch {
      return false;
    }
  }, "Invalid URL format"),

  // File upload validation
  file: z.instanceof(File).refine(
    (file) => file.size > 0,
    "File cannot be empty"
  ),

  // Email validation
  email: z.string().email("Invalid email format"),

  // Non-empty string
  nonEmptyString: z.string().min(1, "This field is required"),

  // Positive number
  positiveNumber: z.number().positive("Must be a positive number"),
};
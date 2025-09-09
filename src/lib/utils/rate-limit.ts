// Optional rate limiting - gracefully handles missing Upstash configuration
let ratelimit: any = null

try {
  const { Ratelimit } = require("@upstash/ratelimit")
  const { Redis } = require("@upstash/redis")

  // Create a new ratelimiter that allows 10 requests per 1 day
  ratelimit = new Ratelimit({
    redis: Redis.fromEnv(),
    limiter: Ratelimit.slidingWindow(10, "1d"),
    analytics: true,
    prefix: "@upstash/ratelimit",
  })
} catch (error) {
  console.warn("Upstash not configured, rate limiting disabled")
}

export async function checkRateLimit(identifier: string) {
  if (!ratelimit) {
    // If rate limiting is not available, allow the request
    return {
      success: true,
      limit: 100,
      reset: Date.now() + 86400000,
      remaining: 99,
      headers: {
        "X-RateLimit-Limit": "100",
        "X-RateLimit-Remaining": "99",
        "X-RateLimit-Reset": (Date.now() + 86400000).toString(),
      },
    }
  }

  try {
    const { success, limit, reset, remaining } = await ratelimit.limit(identifier)

    return {
      success,
      limit,
      reset,
      remaining,
      headers: {
        "X-RateLimit-Limit": limit.toString(),
        "X-RateLimit-Remaining": remaining.toString(),
        "X-RateLimit-Reset": reset.toString(),
      },
    }
  } catch (error) {
    console.error("Rate limiting error:", error)
    // Fall back to allowing the request if rate limiting fails
    return {
      success: true,
      limit: 100,
      reset: Date.now() + 86400000,
      remaining: 99,
      headers: {},
    }
  }
}

export function isRateLimited(_: Request): boolean { return false; }

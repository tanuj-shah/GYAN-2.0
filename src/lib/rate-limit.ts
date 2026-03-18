/**
 * Rate Limiting Utility — GYAN 2.0
 * Uses @upstash/ratelimit with Upstash Redis for distributed rate limiting.
 * Gracefully passes through if Upstash env vars are not configured (dev mode).
 */

import { Ratelimit } from '@upstash/ratelimit'
import { Redis } from '@upstash/redis'
import { NextResponse } from 'next/server'

// Cache rate limiter instances to avoid re-creation on every request
const limiters = new Map<string, Ratelimit>()

function getRateLimiter(
  prefix: string,
  tokens: number,
  window: `${number} ${'ms' | 's' | 'm' | 'h' | 'd'}`
): Ratelimit | null {
  if (!process.env.UPSTASH_REDIS_REST_URL || !process.env.UPSTASH_REDIS_REST_TOKEN) {
    if (process.env.NODE_ENV === 'production') {
      console.warn('[rate-limit] UPSTASH_REDIS_REST_URL or UPSTASH_REDIS_REST_TOKEN not configured — rate limiting is DISABLED in production.')
    }
    return null
  }

  const key = `${prefix}:${tokens}:${window}`
  const cached = limiters.get(key)
  if (cached) return cached

  const limiter = new Ratelimit({
    redis: Redis.fromEnv(),
    limiter: Ratelimit.slidingWindow(tokens, window),
    prefix: `gyan:${prefix}`,
  })
  limiters.set(key, limiter)
  return limiter
}

/** Extract client IP from request headers (works behind Vercel/Cloudflare proxies). */
function getClientIp(request: Request): string {
  return (
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    request.headers.get('x-real-ip') ||
    '127.0.0.1'
  )
}

/**
 * Check rate limit for a request.
 * Returns a 429 NextResponse if rate limit exceeded, or null if the request is allowed.
 * If Upstash is not configured, always returns null (pass-through).
 */
export async function rateLimit(
  request: Request,
  config: {
    prefix: string
    limit: number
    window: `${number} ${'ms' | 's' | 'm' | 'h' | 'd'}`
  }
): Promise<NextResponse | null> {
  const limiter = getRateLimiter(config.prefix, config.limit, config.window)
  if (!limiter) return null

  const ip = getClientIp(request)

  try {
    const { success, limit, remaining, reset } = await limiter.limit(ip)

    if (!success) {
      return NextResponse.json(
        { success: false, message: 'Too many requests. Please try again later.' },
        {
          status: 429,
          headers: {
            'X-RateLimit-Limit': limit.toString(),
            'X-RateLimit-Remaining': remaining.toString(),
            'X-RateLimit-Reset': reset.toString(),
            'Retry-After': Math.ceil((reset - Date.now()) / 1000).toString(),
          },
        }
      )
    }
  } catch {
    console.warn('[rate-limit] Upstash unavailable — passing through.')
  }

  return null
}

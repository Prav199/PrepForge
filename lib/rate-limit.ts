import { NextRequest, NextResponse } from 'next/server';

interface RateLimitRecord {
  count: number;
  resetTime: number;
}

// In-memory sliding window cache
const rateLimitMap = new Map<string, RateLimitRecord>();

// Clean up stale entries every 5 minutes to prevent memory leak
if (typeof setInterval !== 'undefined') {
  setInterval(() => {
    const now = Date.now();
    for (const [key, record] of rateLimitMap.entries()) {
      if (now > record.resetTime) {
        rateLimitMap.delete(key);
      }
    }
  }, 5 * 60 * 1000).unref?.();
}

export interface RateLimitOptions {
  limit?: number; // max requests per window
  windowSeconds?: number; // window size in seconds
  identifier?: string; // custom key suffix or prefix
}

export function getClientIp(req: NextRequest): string {
  const forwarded = req.headers.get('x-forwarded-for');
  if (forwarded) {
    return forwarded.split(',')[0].trim();
  }
  const realIp = req.headers.get('x-real-ip');
  if (realIp) {
    return realIp.trim();
  }
  return '127.0.0.1';
}

/**
 * Check rate limit for a given request.
 * Returns { success: true } if allowed, or an error NextResponse with 429 status.
 */
export function checkRateLimit(
  req: NextRequest,
  options: RateLimitOptions = {}
): { allowed: boolean; response?: NextResponse; remaining: number; reset: number } {
  const limit = options.limit ?? 20;
  const windowMs = (options.windowSeconds ?? 60) * 1000;
  const ip = getClientIp(req);
  const key = `${options.identifier || 'global'}:${ip}`;
  const now = Date.now();

  const record = rateLimitMap.get(key);

  if (!record || now > record.resetTime) {
    rateLimitMap.set(key, { count: 1, resetTime: now + windowMs });
    return { allowed: true, remaining: limit - 1, reset: Math.ceil(windowMs / 1000) };
  }

  if (record.count >= limit) {
    const retryAfter = Math.ceil((record.resetTime - now) / 1000);
    const response = NextResponse.json(
      {
        success: false,
        error: `Too many requests. Please wait ${retryAfter} second${retryAfter === 1 ? '' : 's'} before retrying.`,
      },
      {
        status: 429,
        headers: {
          'Retry-After': String(retryAfter),
          'X-RateLimit-Limit': String(limit),
          'X-RateLimit-Remaining': '0',
          'X-RateLimit-Reset': String(Math.ceil(record.resetTime / 1000)),
        },
      }
    );
    return { allowed: false, response, remaining: 0, reset: retryAfter };
  }

  record.count += 1;
  const remaining = limit - record.count;
  const resetSeconds = Math.ceil((record.resetTime - now) / 1000);

  return { allowed: true, remaining, reset: resetSeconds };
}

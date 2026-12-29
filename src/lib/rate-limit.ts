import { NextRequest, NextResponse } from "next/server";

interface BucketEntry {
  count: number;
  resetAt: number;
}

const buckets = new Map<string, BucketEntry>();

function getClientKey(req: NextRequest): string {
  const cfIp = req.headers.get("cf-connecting-ip");
  if (cfIp) return cfIp.trim();
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return "anonymous";
}

function cleanupExpired(now: number) {
  if (buckets.size < 500) return;
  for (const [k, v] of buckets.entries()) {
    if (v.resetAt <= now) buckets.delete(k);
  }
}

/**
 * Lightweight per-user (IP) sliding-window rate limiter to protect Sarvam API quota.
 * Returns a 429 NextResponse if the caller exceeds `maxRequests` within `windowMs`, or null if allowed.
 */
export function enforceRateLimit(
  req: NextRequest,
  scope: string,
  maxRequests: number,
  windowMs: number = 60 * 60 * 1000
): NextResponse | null {
  const now = Date.now();
  cleanupExpired(now);

  const clientIp = getClientKey(req);
  const key = `${scope}:${clientIp}`;
  const existing = buckets.get(key);

  if (!existing || existing.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return null;
  }

  if (existing.count >= maxRequests) {
    const retryAfterSec = Math.max(1, Math.ceil((existing.resetAt - now) / 1000));
    return NextResponse.json(
      {
        error: `Usage limit reached (${maxRequests} requests per window) to keep this public demo available for everyone. Please try again in ${Math.ceil(retryAfterSec / 60)} min.`,
      },
      {
        status: 429,
        headers: {
          "Retry-After": String(retryAfterSec),
          "X-RateLimit-Limit": String(maxRequests),
          "X-RateLimit-Remaining": "0",
        },
      }
    );
  }

  existing.count += 1;
  return null;
}

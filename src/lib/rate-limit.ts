import { NextRequest, NextResponse } from "next/server";

interface BucketEntry {
  count: number;
  resetAt: number;
}

const memoryBuckets = new Map<string, BucketEntry>();

function getClientKey(req: NextRequest): string {
  const cfIp = req.headers.get("cf-connecting-ip");
  if (cfIp) return cfIp.trim();
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return "anonymous";
}

function cleanupMemory(now: number) {
  if (memoryBuckets.size < 500) return;
  for (const [k, v] of memoryBuckets.entries()) {
    if (v.resetAt <= now) memoryBuckets.delete(k);
  }
}

async function getBucket(key: string, now: number): Promise<BucketEntry | null> {
  const mem = memoryBuckets.get(key);
  if (mem && mem.resetAt > now) return mem;

  try {
    if (typeof caches !== "undefined" && "default" in caches) {
      const cache = (caches as unknown as { default: Cache }).default;
      const cached = await cache.match(`https://rate-limit.internal/${encodeURIComponent(key)}`);
      if (cached) {
        const entry = (await cached.json()) as BucketEntry;
        if (entry && entry.resetAt > now) {
          memoryBuckets.set(key, entry);
          return entry;
        }
      }
    }
  } catch {
    // Fallback to memory bucket
  }
  return null;
}

async function setBucket(key: string, entry: BucketEntry, now: number): Promise<void> {
  memoryBuckets.set(key, entry);
  try {
    if (typeof caches !== "undefined" && "default" in caches) {
      const cache = (caches as unknown as { default: Cache }).default;
      const ttl = Math.max(1, Math.ceil((entry.resetAt - now) / 1000));
      await cache.put(
        `https://rate-limit.internal/${encodeURIComponent(key)}`,
        new Response(JSON.stringify(entry), {
          headers: {
            "Content-Type": "application/json",
            "Cache-Control": `public, max-age=${ttl}`,
          },
        })
      );
    }
  } catch {
    // Non-blocking cache write
  }
}

async function checkWindow(
  key: string,
  maxRequests: number,
  windowMs: number,
  now: number
): Promise<{ blocked: boolean; retryAfterSec: number }> {
  const existing = await getBucket(key, now);
  if (!existing || existing.resetAt <= now) {
    await setBucket(key, { count: 1, resetAt: now + windowMs }, now);
    return { blocked: false, retryAfterSec: 0 };
  }
  if (existing.count >= maxRequests) {
    const retryAfterSec = Math.max(1, Math.ceil((existing.resetAt - now) / 1000));
    return { blocked: true, retryAfterSec };
  }
  await setBucket(key, { count: existing.count + 1, resetAt: existing.resetAt }, now);
  return { blocked: false, retryAfterSec: 0 };
}

function limitResponse(message: string, maxRequests: number, retryAfterSec: number): NextResponse {
  return NextResponse.json(
    { error: message },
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

function isCrossSiteOrForeignOrigin(req: NextRequest): boolean {
  const secFetchSite = req.headers.get("sec-fetch-site");
  if (secFetchSite === "cross-site") return true;

  const origin = req.headers.get("origin");
  if (origin) {
    try {
      const originHost = new URL(origin).host.toLowerCase();
      const requestHost = (req.headers.get("host") || req.nextUrl.host || "").toLowerCase();
      const allowed =
        originHost === requestHost ||
        originHost === "samvaad.satyamjain.workers.dev" ||
        originHost.startsWith("localhost:") ||
        originHost.startsWith("127.0.0.1:");
      if (!allowed) return true;
    } catch {
      return true;
    }
  }
  return false;
}

/**
 * 3-tier rate limiter (Burst/min + Hourly/IP + Global Daily Cap) + Same-Origin guard
 * backed by Cloudflare Cache API + in-memory fallback so limits survive worker restarts.
 */
export async function enforceRateLimit(
  req: NextRequest,
  scope: string,
  maxPerHour: number,
  windowMs: number = 60 * 60 * 1000
): Promise<NextResponse | null> {
  if (isCrossSiteOrForeignOrigin(req)) {
    return NextResponse.json(
      { error: "Cross-site API access is not permitted." },
      { status: 403 }
    );
  }

  const now = Date.now();
  cleanupMemory(now);

  const clientIp = getClientKey(req);

  // 1. Burst guard: prevent rapid automated loops (per minute)
  const maxPerMin = Math.max(3, Math.ceil(maxPerHour / 4));
  const burst = await checkWindow(`burst:${scope}:${clientIp}`, maxPerMin, 60_000, now);
  if (burst.blocked) {
    return limitResponse(
      `Too many requests in a short burst. Please wait ${burst.retryAfterSec}s before trying again.`,
      maxPerMin,
      burst.retryAfterSec
    );
  }

  // 2. Per-user hourly cap
  const hourly = await checkWindow(`hour:${scope}:${clientIp}`, maxPerHour, windowMs, now);
  if (hourly.blocked) {
    return limitResponse(
      `Hourly demo limit reached (${maxPerHour}/hr) to keep this app free for everyone. Try again in ${Math.ceil(hourly.retryAfterSec / 60)} min.`,
      maxPerHour,
      hourly.retryAfterSec
    );
  }

  // 3. Global daily circuit-breaker across all users
  const dailyGlobalMax = maxPerHour * 15;
  const globalDay = await checkWindow(`global:${scope}`, dailyGlobalMax, 24 * 60 * 60 * 1000, now);
  if (globalDay.blocked) {
    return limitResponse(
      "Daily public demo capacity reached for now. Please check back later.",
      dailyGlobalMax,
      globalDay.retryAfterSec
    );
  }

  return null;
}

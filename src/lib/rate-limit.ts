// IPS Mohania - Rate Limiting Utility
// In-memory sliding window rate limiter for public form endpoints
// For production at scale, replace the store with Redis

import type { RateLimitResult } from "@/types";

type WindowEntry = {
  count: number;
  resetAt: number;
};

// In-memory store: Map<key, WindowEntry>
// This resets on server restart — acceptable for a school site
// For production scale, swap for Redis with INCR + EXPIRE
const store = new Map<string, WindowEntry>();

// Cleanup stale entries every 5 minutes
if (typeof setInterval !== "undefined") {
  setInterval(() => {
    const now = Date.now();
    for (const [key, entry] of store.entries()) {
      if (entry.resetAt < now) store.delete(key);
    }
  }, 5 * 60 * 1000);
}

type RateLimitOptions = {
  /** Maximum requests in the window */
  limit: number;
  /** Window size in seconds */
  windowSeconds: number;
};

/**
 * Check whether the given key is within the rate limit.
 * Returns { allowed: true } or { allowed: false, retryAfter: seconds }.
 */
export function checkRateLimit(
  key: string,
  options: RateLimitOptions
): RateLimitResult {
  const now = Date.now();
  const windowMs = options.windowSeconds * 1000;

  const existing = store.get(key);

  if (!existing || existing.resetAt < now) {
    // New window
    store.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: true };
  }

  if (existing.count >= options.limit) {
    const retryAfter = Math.ceil((existing.resetAt - now) / 1000);
    return { allowed: false, retryAfter };
  }

  existing.count += 1;
  return { allowed: true };
}

// ─── Pre-configured limiters ──────────────────────────────────────────────────

/** Admission form: max 3 per IP per hour */
export function admissionRateLimit(ip: string): RateLimitResult {
  return checkRateLimit(`admission:${ip}`, {
    limit: 3,
    windowSeconds: 60 * 60,
  });
}

/** Contact form: max 5 per IP per 10 minutes */
export function contactRateLimit(ip: string): RateLimitResult {
  return checkRateLimit(`contact:${ip}`, {
    limit: 5,
    windowSeconds: 10 * 60,
  });
}

/** Admin login: max 10 attempts per IP per 15 minutes */
export function loginRateLimit(ip: string): RateLimitResult {
  return checkRateLimit(`login:${ip}`, {
    limit: 10,
    windowSeconds: 15 * 60,
  });
}

// ─── Get client IP from Next.js request headers ───────────────────────────────

export function getClientIp(headers: Headers): string {
  return (
    headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    headers.get("x-real-ip") ||
    "unknown"
  );
}

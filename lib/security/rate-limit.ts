import 'server-only';
import { headers } from 'next/headers';
import { prisma } from '@/lib/prisma';

export interface RateLimitResult {
  ok: boolean;
  retryAfterSeconds: number;
}

/** Best-effort client IP from proxy headers (falls back to "unknown" in dev). */
export async function getClientIp(): Promise<string> {
  const h = await headers();
  const fwd = h.get('x-forwarded-for');
  if (fwd) return fwd.split(',')[0]?.trim() || 'unknown';
  return h.get('x-real-ip')?.trim() || 'unknown';
}

/**
 * Fixed-window rate limiter. Permits `limit` hits per `windowSeconds` for a
 * key. DB-backed so limits survive restarts and hold across serverless
 * instances. Fails OPEN if the store errors — never blocks legitimate users
 * because of an infrastructure hiccup.
 */
export async function rateLimit(
  key: string,
  limit: number,
  windowSeconds: number,
): Promise<RateLimitResult> {
  const now = new Date();
  try {
    const existing = await prisma.rateLimit.findUnique({ where: { key } });

    if (!existing || existing.expiresAt <= now) {
      const expiresAt = new Date(now.getTime() + windowSeconds * 1000);
      await prisma.rateLimit.upsert({
        where: { key },
        create: { key, count: 1, expiresAt },
        update: { count: 1, expiresAt },
      });
      return { ok: true, retryAfterSeconds: 0 };
    }

    if (existing.count >= limit) {
      const retryAfterSeconds = Math.max(
        1,
        Math.ceil((existing.expiresAt.getTime() - now.getTime()) / 1000),
      );
      return { ok: false, retryAfterSeconds };
    }

    await prisma.rateLimit.update({
      where: { key },
      data: { count: { increment: 1 } },
    });
    return { ok: true, retryAfterSeconds: 0 };
  } catch {
    return { ok: true, retryAfterSeconds: 0 };
  }
}

export function retryMessage(seconds: number): string {
  const mins = Math.ceil(seconds / 60);
  return `Too many attempts. Please try again in ${mins} minute${mins === 1 ? '' : 's'}.`;
}

/** Runs several limiters; returns the first one that trips (so all counters still increment is not desired — short-circuits). */
export async function enforceRateLimits(
  limits: Array<{ key: string; limit: number; windowSeconds: number }>,
): Promise<RateLimitResult> {
  for (const l of limits) {
    const res = await rateLimit(l.key, l.limit, l.windowSeconds);
    if (!res.ok) return res;
  }
  return { ok: true, retryAfterSeconds: 0 };
}

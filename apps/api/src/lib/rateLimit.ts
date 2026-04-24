export type RateLimitDecision = {
  allowed: boolean;
  code?: 'too_many_attempts';
  retryAfterSeconds?: number;
};

export type RateLimitBucket = {
  count: number;
  resetAt: number;
  blockedUntil?: number;
};

export function decideRateLimit(
  bucket: RateLimitBucket | undefined,
  now: number,
  limit: number,
  blockMs: number,
): RateLimitDecision {
  if (bucket?.blockedUntil && bucket.blockedUntil > now) {
    return {
      allowed: false,
      code: 'too_many_attempts',
      retryAfterSeconds: Math.ceil((bucket.blockedUntil - now) / 1000),
    };
  }

  if (!bucket || bucket.resetAt <= now) {
    return { allowed: true };
  }

  if (bucket.count >= limit) {
    return {
      allowed: false,
      code: 'too_many_attempts',
      retryAfterSeconds: Math.ceil(blockMs / 1000),
    };
  }

  return { allowed: true };
}

export function nextRateLimitBucket(
  bucket: RateLimitBucket | undefined,
  now: number,
  windowMs: number,
  exceeded: boolean,
): RateLimitBucket {
  if (!bucket || bucket.resetAt <= now) {
    return {
      count: 1,
      resetAt: now + windowMs,
    };
  }

  return {
    count: bucket.count + 1,
    resetAt: bucket.resetAt,
    blockedUntil: exceeded ? now + windowMs : bucket.blockedUntil,
  };
}

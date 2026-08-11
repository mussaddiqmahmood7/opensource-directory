import crypto from 'node:crypto';
import { redis } from '@/lib/redis';

const MAX_QUALITY_ATTEMPTS = 2;
const ATTEMPT_WINDOW_SECONDS = 24 * 60 * 60;

function attemptKey(operation: 'insert' | 'publish', identity: string) {
  const digest = crypto
    .createHash('sha256')
    .update(identity.toLowerCase())
    .digest('base64url');
  return `mcp:quality-attempt:${operation}:${digest}`;
}

export async function consumeQualityAttempt(
  operation: 'insert' | 'publish',
  identity: string
) {
  const key = attemptKey(operation, identity);
  const attempts = await redis.incr(key);
  if (attempts === 1) await redis.expire(key, ATTEMPT_WINDOW_SECONDS);
  return {
    allowed: attempts <= MAX_QUALITY_ATTEMPTS,
    attempts,
    remaining: Math.max(0, MAX_QUALITY_ATTEMPTS - attempts),
    retryAfterSeconds: ATTEMPT_WINDOW_SECONDS,
  };
}

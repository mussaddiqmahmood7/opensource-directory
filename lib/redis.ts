import { Redis } from '@upstash/redis';

let url = process.env.REDIS_URL || process.env.UPSTASH_REDIS_REST_URL || '';
let token = process.env.UPSTASH_REDIS_REST_TOKEN || '';

// Auto-convert standard Redis URLs (rediss://) to Upstash REST format
if (url.startsWith('redis://') || url.startsWith('rediss://')) {
  try {
    const parsed = new URL(url);
    url = `https://${parsed.hostname}`;
    if (parsed.password) {
      token = parsed.password;
    }
  } catch {
    // Fallback if parsing fails
  }
}

export const redis = new Redis({ url, token });

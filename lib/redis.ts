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

export async function storeOAuthCode(
  code: string,
  clientId: string,
  redirectUri: string
) {
  // Store the code for 5 minutes (300 seconds)
  await redis.set(
    `oauth_code:${code}`,
    JSON.stringify({ clientId, redirectUri }),
    { ex: 300 }
  );
}

export async function getAndVerifyOAuthCode(
  code: string
): Promise<{ clientId: string; redirectUri: string } | null> {
  const key = `oauth_code:${code}`;
  const data = await redis.get<{ clientId: string; redirectUri: string }>(key);
  if (data) {
    // Single use only, delete it immediately after reading
    await redis.del(key);
    return typeof data === 'string' ? JSON.parse(data) : data;
  }
  return null;
}

import crypto from 'crypto';
import { redis } from '@/lib/redis';

export const MCP_SCOPE = 'tilobox:write';

export function canonicalMcpResource(request: Request) {
  return `${new URL(request.url).origin}/api/mcp`;
}

function secureEqual(left: string, right: string) {
  const leftBuffer = Buffer.from(left);
  const rightBuffer = Buffer.from(right);
  return (
    leftBuffer.length === rightBuffer.length &&
    crypto.timingSafeEqual(leftBuffer, rightBuffer)
  );
}

export function accessTokenKey(token: string) {
  return `oauth:token:${crypto.createHash('sha256').update(token).digest('hex')}`;
}

export async function validateMcpAuth(request: Request): Promise<boolean> {
  const authHeader = request.headers.get('authorization');
  if (!authHeader?.startsWith('Bearer ')) return false;

  const token = authHeader.slice('Bearer '.length).trim();
  const serviceSecret = process.env.MCP_SECRET;
  if (serviceSecret && secureEqual(token, serviceSecret)) return true;

  const tokenData = await redis.get<{ resource: string; scope: string }>(
    accessTokenKey(token)
  );
  return (
    tokenData?.resource === canonicalMcpResource(request) &&
    tokenData.scope === MCP_SCOPE
  );
}

export function isAllowedMcpOrigin(request: Request) {
  const origin = request.headers.get('origin');
  if (!origin) return true;

  const requestOrigin = new URL(request.url).origin;
  const configured = (process.env.MCP_ALLOWED_ORIGINS ?? '')
    .split(',')
    .map((value) => value.trim())
    .filter(Boolean);
  return new Set([requestOrigin, ...configured]).has(origin);
}

export function mcpCorsHeaders(request: Request) {
  const origin = request.headers.get('origin');
  return {
    'Access-Control-Allow-Origin': origin ?? new URL(request.url).origin,
    Vary: 'Origin',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers':
      'Content-Type, Authorization, mcp-protocol-version, mcp-session-id',
    'Access-Control-Expose-Headers':
      'mcp-session-id, WWW-Authenticate, MCP-Resource',
  };
}

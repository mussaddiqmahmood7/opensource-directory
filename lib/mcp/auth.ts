import crypto from 'crypto';
import { redis } from '@/lib/redis';

/** Deliberately non-generic public endpoint. Change only with a coordinated client migration. */
export const MCP_PATH = '/api/mcp/tilobox-connect-v1';
export const MCP_SCOPE_READ = 'tilobox:read';
export const MCP_SCOPE_WRITE = 'tilobox:write';
export const MCP_SUPPORTED_SCOPES = [MCP_SCOPE_READ, MCP_SCOPE_WRITE] as const;

export type McpPrincipal = {
  kind: 'service' | 'oauth';
  scopes: string[];
  subject?: string;
};

type StoredAccessToken = {
  clientId: string;
  resource: string;
  scopes: string[];
  subject: string;
};

export type OAuthCode = {
  clientId: string;
  redirectUri: string;
  codeChallenge: string;
  resource: string;
  scopes: string[];
  subject: string;
};

export function mcpResource(request: Request) {
  return `${new URL(request.url).origin}${MCP_PATH}`;
}

export function protectedResourceMetadataUrl(request: Request) {
  return `${new URL(request.url).origin}/.well-known/oauth-protected-resource${MCP_PATH}`;
}

export function configuredRedirectUris() {
  return (process.env.OAUTH_REDIRECT_URI ?? '')
    .split(',')
    .map((uri) => uri.trim())
    .filter(Boolean);
}

export function isSameResource(a: string, b: string) {
  const normalize = (r: string) => r.replace(/^https?:\/\/(www\.)?/, '');
  return normalize(a) === normalize(b);
}

export function configuredWriteSubjects() {
  return new Set(
    (process.env.MCP_OAUTH_WRITE_USER_IDS ?? '')
      .split(',')
      .map((id) => id.trim())
      .filter(Boolean)
  );
}

export function scopesForSubject(subject: string) {
  return configuredWriteSubjects().has(subject)
    ? [...MCP_SUPPORTED_SCOPES]
    : [MCP_SCOPE_READ];
}

export function parseRequestedScopes(
  scope: string | null,
  allowedScopes: string[]
) {
  const requested = (scope ?? MCP_SCOPE_READ)
    .split(' ')
    .filter(Boolean)
    .map((value) =>
      value === 'read'
        ? MCP_SCOPE_READ
        : value === 'write'
          ? MCP_SCOPE_WRITE
          : value
    );
  if (
    !requested.length ||
    requested.some((value) => !allowedScopes.includes(value))
  ) {
    return null;
  }
  return [...new Set(requested)];
}

function hash(value: string) {
  return crypto.createHash('sha256').update(value).digest('base64url');
}

function randomToken() {
  return crypto.randomBytes(32).toString('base64url');
}

function constantTimeEqual(left: string, right: string) {
  const leftBuffer = Buffer.from(left);
  const rightBuffer = Buffer.from(right);
  return (
    leftBuffer.length === rightBuffer.length &&
    crypto.timingSafeEqual(leftBuffer, rightBuffer)
  );
}

export function isAllowedOrigin(request: Request) {
  const origin = request.headers.get('origin');
  if (!origin) return true;

  const allowed = new Set(
    (process.env.MCP_ALLOWED_ORIGINS ?? '')
      .split(',')
      .map((value) => value.trim())
      .filter(Boolean)
  );
  return allowed.has(origin);
}

export function corsHeaders(request: Request): Record<string, string> {
  const origin = request.headers.get('origin');
  if (!origin || !isAllowedOrigin(request)) return {};

  return {
    'Access-Control-Allow-Origin': origin,
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers':
      'Authorization, Content-Type, MCP-Protocol-Version, Mcp-Session-Id, Last-Event-ID',
    'Access-Control-Expose-Headers': 'Mcp-Session-Id',
    Vary: 'Origin',
  };
}

export async function validateMcpAuth(
  request: Request
): Promise<McpPrincipal | null> {
  const header = request.headers.get('authorization');
  const token = header?.match(/^Bearer\s+(.+)$/i)?.[1];
  if (!token) return null;

  const serviceSecret = process.env.MCP_SECRET;
  if (serviceSecret && constantTimeEqual(token, serviceSecret)) {
    return { kind: 'service', scopes: [...MCP_SUPPORTED_SCOPES] };
  }

  const stored = await redis.get<StoredAccessToken>(
    `mcp:access:${hash(token)}`
  );
  if (!stored || stored.resource !== mcpResource(request)) return null;

  return { kind: 'oauth', scopes: stored.scopes, subject: stored.subject };
}

export async function createAuthorizationCode(code: string, value: OAuthCode) {
  await redis.set(`mcp:oauth:code:${hash(code)}`, value, { ex: 300 });
}

export async function consumeAuthorizationCode(code: string) {
  return redis.getdel<OAuthCode>(`mcp:oauth:code:${hash(code)}`);
}

export async function issueOAuthTokens(input: {
  clientId: string;
  resource: string;
  scopes: string[];
  subject: string;
}) {
  const accessToken = randomToken();
  const refreshToken = randomToken();
  const value: StoredAccessToken = input;

  await Promise.all([
    redis.set(`mcp:access:${hash(accessToken)}`, value, { ex: 3600 }),
    redis.set(`mcp:refresh:${hash(refreshToken)}`, value, {
      ex: 60 * 60 * 24 * 30,
    }),
  ]);

  return { accessToken, refreshToken };
}

export async function consumeRefreshToken(token: string) {
  return redis.getdel<StoredAccessToken>(`mcp:refresh:${hash(token)}`);
}

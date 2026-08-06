import crypto from 'crypto';
import { NextResponse } from 'next/server';
import { redis } from '@/lib/redis';
import { accessTokenKey } from '@/lib/mcp/auth';

type TokenBody = Record<string, string>;
type AuthorizationCode = {
  clientId: string;
  redirectUri: string;
  codeChallenge: string;
  resource: string;
  scope: string;
};

function oauthError(error: string, description: string, status = 400) {
  return NextResponse.json(
    { error, error_description: description },
    { status }
  );
}

async function parseBody(request: Request): Promise<TokenBody> {
  const contentType = request.headers.get('content-type') || '';
  if (contentType.includes('application/json')) return request.json();
  return Object.fromEntries(
    new URLSearchParams(await request.text()).entries()
  );
}

function readBasicCredentials(request: Request) {
  const header = request.headers.get('authorization');
  if (!header?.startsWith('Basic ')) return null;
  const decoded = Buffer.from(header.slice(6), 'base64').toString('utf8');
  const separator = decoded.indexOf(':');
  if (separator < 0) return null;
  return {
    clientId: decoded.slice(0, separator),
    clientSecret: decoded.slice(separator + 1),
  };
}

function pkceChallenge(verifier: string) {
  return crypto.createHash('sha256').update(verifier).digest('base64url');
}

function secureEqual(left: string, right: string) {
  const leftBuffer = Buffer.from(left);
  const rightBuffer = Buffer.from(right);
  return (
    leftBuffer.length === rightBuffer.length &&
    crypto.timingSafeEqual(leftBuffer, rightBuffer)
  );
}

export async function POST(request: Request) {
  try {
    const body = await parseBody(request);
    const basic = readBasicCredentials(request);
    const clientId = body.client_id || basic?.clientId;
    const clientSecret = body.client_secret || basic?.clientSecret;

    if (body.grant_type !== 'authorization_code') {
      return oauthError(
        'unsupported_grant_type',
        'Only authorization_code is supported.'
      );
    }
    if (!body.code || !clientId || !body.code_verifier || !body.redirect_uri) {
      return oauthError(
        'invalid_request',
        'code, client_id, code_verifier, and redirect_uri are required.'
      );
    }
    if (clientId !== process.env.OAUTH_CLIENT_ID) {
      return oauthError('invalid_client', 'Unknown OAuth client.', 401);
    }
    const expectedSecret = process.env.OAUTH_CLIENT_SECRET;
    if (
      expectedSecret &&
      (!clientSecret || !secureEqual(clientSecret, expectedSecret))
    ) {
      return oauthError('invalid_client', 'Client authentication failed.', 401);
    }

    const codeData = await redis.getdel<AuthorizationCode>(
      `oauth:code:${body.code}`
    );
    if (!codeData) {
      return oauthError(
        'invalid_grant',
        'Authorization code is invalid or expired.'
      );
    }
    if (
      codeData.clientId !== clientId ||
      codeData.redirectUri !== body.redirect_uri ||
      (body.resource && codeData.resource !== body.resource) ||
      codeData.codeChallenge !== pkceChallenge(body.code_verifier)
    ) {
      return oauthError(
        'invalid_grant',
        'Authorization code validation failed.'
      );
    }

    const accessToken = crypto.randomBytes(32).toString('base64url');
    await redis.set(
      accessTokenKey(accessToken),
      { resource: codeData.resource, scope: codeData.scope },
      { ex: 3600 }
    );

    return NextResponse.json(
      {
        access_token: accessToken,
        token_type: 'Bearer',
        expires_in: 3600,
        refresh_token: crypto.randomBytes(32).toString('base64url'),
        scope: codeData.scope,
      },
      { headers: { 'Cache-Control': 'no-store', Pragma: 'no-cache' } }
    );
  } catch (error) {
    console.error('OAuth token exchange failed', error);
    return oauthError(
      'server_error',
      'Token exchange could not be completed.',
      500
    );
  }
}

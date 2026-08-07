import crypto from 'crypto';
import { NextResponse } from 'next/server';
import {
  consumeAuthorizationCode,
  consumeRefreshToken,
  issueOAuthTokens,
  isSameResource,
  mcpResource,
} from '@/lib/mcp/auth';

type TokenBody = Record<string, string>;

function oauthError(error: string, description: string, status = 400) {
  return NextResponse.json(
    { error, error_description: description },
    { status, headers: { 'Cache-Control': 'no-store' } }
  );
}

function parseBasicAuthorization(value: string | null) {
  if (!value?.startsWith('Basic ')) return null;
  try {
    const decoded = Buffer.from(value.slice(6), 'base64').toString('utf8');
    const separator = decoded.indexOf(':');
    return separator >= 0
      ? {
          clientId: decoded.slice(0, separator),
          clientSecret: decoded.slice(separator + 1),
        }
      : null;
  } catch {
    return null;
  }
}

function secureEqual(left: string, right: string) {
  const a = Buffer.from(left);
  const b = Buffer.from(right);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

async function bodyOf(request: Request): Promise<TokenBody> {
  const contentType = request.headers.get('content-type') ?? '';
  if (contentType.includes('application/json')) return await request.json();
  return Object.fromEntries(
    new URLSearchParams(await request.text()).entries()
  );
}

function validateClient(body: TokenBody, request: Request) {
  const basic = parseBasicAuthorization(request.headers.get('authorization'));
  const clientId = basic?.clientId ?? body.client_id;
  const clientSecret = basic?.clientSecret ?? body.client_secret;
  const configuredId = process.env.OAUTH_CLIENT_ID;
  const configuredSecret = process.env.OAUTH_CLIENT_SECRET;

  if (!configuredId || clientId !== configuredId) return null;
  if (
    configuredSecret &&
    (!clientSecret || !secureEqual(clientSecret, configuredSecret))
  )
    return null;
  return clientId;
}

export async function POST(request: Request) {
  try {
    const body = await bodyOf(request);
    const clientId = validateClient(body, request);
    console.info('MCP OAuth token request', {
      grantType: body.grant_type ?? null,
      hasClientId: Boolean(
        body.client_id || request.headers.get('authorization')
      ),
      hasClientAuthentication: Boolean(
        request.headers.get('authorization') || body.client_secret
      ),
      hasResource: Boolean(body.resource),
    });
    if (!clientId)
      return oauthError('invalid_client', 'Client authentication failed.', 401);

    if (body.grant_type === 'authorization_code') {
      if (!body.code || !body.code_verifier || !body.redirect_uri) {
        return oauthError(
          'invalid_request',
          'code, code_verifier, and redirect_uri are required.'
        );
      }
      const code = await consumeAuthorizationCode(body.code);
      if (!code)
        return oauthError(
          'invalid_grant',
          'Authorization code is invalid or expired.'
        );
      const verifierChallenge = crypto
        .createHash('sha256')
        .update(body.code_verifier)
        .digest('base64url');
      const resource = body.resource || mcpResource(request);
      if (
        code.clientId !== clientId ||
        code.redirectUri !== body.redirect_uri ||
        !isSameResource(code.resource, resource) ||
        !isSameResource(resource, mcpResource(request)) ||
        !secureEqual(code.codeChallenge, verifierChallenge)
      ) {
        return oauthError(
          'invalid_grant',
          'Authorization code binding validation failed.'
        );
      }
      const tokens = await issueOAuthTokens(code);
      return NextResponse.json(
        {
          access_token: tokens.accessToken,
          refresh_token: tokens.refreshToken,
          token_type: 'Bearer',
          expires_in: 3600,
          scope: code.scopes.join(' '),
        },
        { headers: { 'Cache-Control': 'no-store', Pragma: 'no-cache' } }
      );
    }

    if (body.grant_type === 'refresh_token') {
      const resource = body.resource || mcpResource(request);
      if (
        !body.refresh_token ||
        !isSameResource(resource, mcpResource(request))
      ) {
        return oauthError(
          'invalid_request',
          'refresh_token is required and resource must be canonical when supplied.'
        );
      }
      const current = await consumeRefreshToken(body.refresh_token);
      if (
        !current ||
        current.clientId !== clientId ||
        !isSameResource(current.resource, resource)
      ) {
        return oauthError(
          'invalid_grant',
          'Refresh token is invalid or expired.'
        );
      }
      const tokens = await issueOAuthTokens(current);
      return NextResponse.json(
        {
          access_token: tokens.accessToken,
          refresh_token: tokens.refreshToken,
          token_type: 'Bearer',
          expires_in: 3600,
          scope: current.scopes.join(' '),
        },
        { headers: { 'Cache-Control': 'no-store', Pragma: 'no-cache' } }
      );
    }

    return oauthError(
      'unsupported_grant_type',
      'Supported grants are authorization_code and refresh_token.'
    );
  } catch (error) {
    console.error('OAuth token exchange failed', error);
    return oauthError('server_error', 'Token exchange failed.', 500);
  }
}

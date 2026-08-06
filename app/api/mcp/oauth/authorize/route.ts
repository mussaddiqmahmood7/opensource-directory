import crypto from 'crypto';
import { NextResponse } from 'next/server';
import { redis } from '@/lib/redis';
import { MCP_SCOPE } from '@/lib/mcp/auth';

function oauthError(error: string, description: string, status = 400) {
  return NextResponse.json(
    { error, error_description: description },
    { status }
  );
}

function configuredRedirectUris() {
  return (process.env.OAUTH_REDIRECT_URI ?? '')
    .split(',')
    .map((value) => value.trim())
    .filter(Boolean);
}

function isAllowedRedirectUri(value: string | null) {
  if (!value) return false;

  const configured = configuredRedirectUris();
  if (configured.length > 0) return configured.includes(value);

  try {
    const url = new URL(value);
    return (
      url.protocol === 'https:' ||
      (process.env.NODE_ENV !== 'production' && url.hostname === 'localhost')
    );
  } catch {
    return false;
  }
}

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const clientId = url.searchParams.get('client_id');
    const redirectUri = url.searchParams.get('redirect_uri');
    const responseType = url.searchParams.get('response_type');
    const codeChallenge = url.searchParams.get('code_challenge');
    const challengeMethod = url.searchParams.get('code_challenge_method');
    const resource = url.searchParams.get('resource');
    const scope = url.searchParams.get('scope') || MCP_SCOPE;
    const state = url.searchParams.get('state');

    if (clientId !== process.env.OAUTH_CLIENT_ID) {
      return oauthError('invalid_client', 'Unknown OAuth client.');
    }
    if (!redirectUri || !isAllowedRedirectUri(redirectUri)) {
      return oauthError('invalid_request', 'Redirect URI mismatch.');
    }
    if (responseType !== 'code') {
      return oauthError('unsupported_response_type', 'Only code is supported.');
    }
    if (
      challengeMethod !== 'S256' ||
      !codeChallenge ||
      !/^[A-Za-z0-9_-]{43,128}$/.test(codeChallenge)
    ) {
      return oauthError(
        'invalid_request',
        'A valid S256 PKCE challenge is required.'
      );
    }

    const expectedResource = `${url.origin}/api/mcp`;
    if (resource && resource !== expectedResource) {
      return oauthError('invalid_target', 'The MCP resource is invalid.');
    }
    if (scope !== MCP_SCOPE) {
      return oauthError('invalid_scope', `Required scope: ${MCP_SCOPE}`);
    }

    const code = crypto.randomUUID();
    await redis.set(
      `oauth:code:${code}`,
      {
        clientId,
        redirectUri,
        codeChallenge,
        resource: resource || expectedResource,
        scope,
      },
      { ex: 300 }
    );

    const destination = new URL(redirectUri);
    destination.searchParams.set('code', code);
    if (state) destination.searchParams.set('state', state);
    return NextResponse.redirect(destination);
  } catch (error) {
    console.error('OAuth authorization failed', error);
    return oauthError(
      'server_error',
      'Authorization could not be completed.',
      500
    );
  }
}

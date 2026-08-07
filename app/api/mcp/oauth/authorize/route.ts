import crypto from 'crypto';
import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import {
  configuredRedirectUris,
  createAuthorizationCode,
  isSameResource,
  mcpResource,
  parseRequestedScopes,
  scopesForSubject,
} from '@/lib/mcp/auth';

function oauthError(error: string, description: string) {
  return NextResponse.json(
    { error, error_description: description },
    { status: 400, headers: { 'Cache-Control': 'no-store' } }
  );
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const clientId = url.searchParams.get('client_id');
  const redirectUri = url.searchParams.get('redirect_uri');
  const state = url.searchParams.get('state');
  const resource = url.searchParams.get('resource');
  const responseType = url.searchParams.get('response_type');
  const codeChallenge = url.searchParams.get('code_challenge');
  const challengeMethod = url.searchParams.get('code_challenge_method');
  const canonicalResource = mcpResource(request);

  console.info('MCP OAuth authorization request', {
    hasClientId: Boolean(clientId),
    redirectUriRegistered: Boolean(
      redirectUri && configuredRedirectUris().includes(redirectUri)
    ),
    resource:
      resource === canonicalResource
        ? 'canonical'
        : resource
          ? 'other'
          : 'omitted',
    responseType,
    pkceMethod: challengeMethod,
    hasCodeChallenge: Boolean(codeChallenge),
  });

  if (
    !process.env.OAUTH_CLIENT_ID ||
    clientId !== process.env.OAUTH_CLIENT_ID
  ) {
    return oauthError('invalid_client', 'Unknown OAuth client.');
  }
  if (!redirectUri || !configuredRedirectUris().includes(redirectUri)) {
    return oauthError('invalid_request', 'Redirect URI is not registered.');
  }
  if (responseType !== 'code') {
    return oauthError(
      'unsupported_response_type',
      'Only authorization code flow is supported.'
    );
  }
  if (!codeChallenge || challengeMethod !== 'S256') {
    return oauthError('invalid_request', 'S256 PKCE is required.');
  }
  if (resource && !isSameResource(resource, canonicalResource)) {
    return oauthError(
      'invalid_target',
      'The resource must be the canonical MCP endpoint.'
    );
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    const loginUrl = new URL('/login', url.origin);
    loginUrl.searchParams.set('next', `${url.pathname}${url.search}`);
    return NextResponse.redirect(loginUrl);
  }

  const scopes = parseRequestedScopes(
    url.searchParams.get('scope'),
    scopesForSubject(user.id)
  );
  if (!scopes) {
    return oauthError(
      'invalid_scope',
      'The requested scope is not approved for this account.'
    );
  }

  const code = crypto.randomBytes(32).toString('base64url');
  await createAuthorizationCode(code, {
    clientId,
    redirectUri,
    codeChallenge,
    resource: canonicalResource,
    scopes,
    subject: user.id,
  });

  const redirect = new URL(redirectUri);
  redirect.searchParams.set('code', code);
  if (state) redirect.searchParams.set('state', state);
  return NextResponse.redirect(redirect, {
    headers: { 'Cache-Control': 'no-store' },
  });
}

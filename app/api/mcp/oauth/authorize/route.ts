import { NextResponse } from 'next/server';
import { redis } from '@/lib/redis';
import crypto from 'crypto';

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    console.log('[OAUTH AUTHORIZE] GET accessed:', url.toString());

    const clientId = url.searchParams.get('client_id');
    const redirectUri = url.searchParams.get('redirect_uri');
    const state = url.searchParams.get('state');

    console.log('[OAUTH AUTHORIZE] Params:', { clientId, redirectUri, state });

    // 1. Validate Client ID
    const expectedClientId = process.env.OAUTH_CLIENT_ID;
    if (!expectedClientId || clientId !== expectedClientId) {
      return NextResponse.json({ error: 'invalid_client' }, { status: 400 });
    }

    // 2. Validate Redirect URI
    const expectedRedirectUri = process.env.OAUTH_REDIRECT_URI;
    if (!expectedRedirectUri || redirectUri !== expectedRedirectUri) {
      return NextResponse.json(
        { error: 'invalid_request', description: 'Redirect URI mismatch' },
        { status: 400 }
      );
    }

    // Authentication check removed:
    // This is a private app, we generate the code immediately without requiring human login.

    // 4. Generate Authorization Code
    const code = crypto.randomUUID();

    // Store in Upstash Redis (valid for 5 minutes)
    await redis.set(
      `oauth:code:${code}`,
      { clientId, redirectUri },
      { ex: 300 }
    );

    // 5. Redirect back to client with code and state
    const redirectUrl = new URL(redirectUri);
    redirectUrl.searchParams.set('code', code);
    if (state) {
      redirectUrl.searchParams.set('state', state);
    }

    return NextResponse.redirect(redirectUrl);
  } catch (error) {
    console.error('OAuth Authorize Error:', error);
    return NextResponse.json({ error: 'server_error' }, { status: 500 });
  }
}

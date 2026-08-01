import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { Redis } from '@upstash/redis';

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const clientId = url.searchParams.get('client_id');
    const redirectUri = url.searchParams.get('redirect_uri');
    const state = url.searchParams.get('state');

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

    // 3. Check Authentication
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      // User is not logged in. Redirect to /login with a 'next' query param
      // so they come back to this authorize flow after logging in.
      const loginUrl = new URL('/login', request.url);
      // We pass the full original URL (including all query params) as 'next'
      loginUrl.searchParams.set(
        'next',
        request.url.replace(url.origin, '') // path + query string
      );
      return NextResponse.redirect(loginUrl);
    }

    // 4. Generate Authorization Code
    const code = crypto.randomUUID();

    // Store in Upstash Redis (valid for 5 minutes)
    const redis = Redis.fromEnv();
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

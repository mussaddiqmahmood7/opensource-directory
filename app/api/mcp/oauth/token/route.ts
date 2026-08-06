import { NextResponse } from 'next/server';
import { redis } from '@/lib/redis';

export async function POST(request: Request) {
  try {
    console.log('[OAUTH TOKEN] POST accessed:', request.url);

    // OAuth token requests can be application/x-www-form-urlencoded or application/json
    const contentType = request.headers.get('content-type') || '';
    let body: Record<string, string> = {};

    if (contentType.includes('application/json')) {
      body = await request.json();
    } else {
      const text = await request.text();
      const params = new URLSearchParams(text);
      body = Object.fromEntries(params.entries());
    }

    console.log('[OAUTH TOKEN] Request body keys:', Object.keys(body));

    const authHeader = request.headers.get('authorization');
    if (authHeader && authHeader.startsWith('Basic ')) {
      const b64 = authHeader.split(' ')[1];
      const decoded = Buffer.from(b64, 'base64').toString('ascii');
      const [id, secret] = decoded.split(':');
      if (!body.client_id) body.client_id = id;
      if (!body.client_secret) body.client_secret = secret;
    }

    const { grant_type, code, client_id, client_secret } = body;

    // 1. Basic validation
    if (grant_type !== 'authorization_code') {
      return NextResponse.json(
        { error: 'unsupported_grant_type' },
        { status: 400 }
      );
    }

    if (!code || !client_id) {
      console.error('[OAuth Token] Missing code or client_id', {
        receivedCode: !!code,
        receivedClientId: !!client_id,
        body,
        authHeader: !!authHeader,
      });
      return NextResponse.json({ error: 'invalid_request' }, { status: 400 });
    }

    // 2. Validate client credentials
    const expectedClientId = process.env.OAUTH_CLIENT_ID;
    const expectedClientSecret = process.env.OAUTH_CLIENT_SECRET;

    if (client_id !== expectedClientId) {
      console.error('[OAuth Token] Invalid client ID', {
        receivedClientId: client_id,
        expectedClientId,
      });
      return NextResponse.json({ error: 'invalid_client' }, { status: 401 });
    }

    // Only validate secret if it was provided or if we enforce it.
    // Gemini might use PKCE instead of a secret for public clients.
    if (
      expectedClientSecret &&
      client_secret &&
      client_secret !== expectedClientSecret
    ) {
      console.error('[OAuth Token] Invalid client secret', {
        receivedClientSecretLength: client_secret?.length,
        expectedClientSecretLength: expectedClientSecret?.length,
      });
      return NextResponse.json({ error: 'invalid_client' }, { status: 401 });
    }

    // 3. Verify the authorization code in Redis
    const redisKey = `oauth:code:${code}`;
    const codeData = await redis.get<{
      clientId: string;
      redirectUri: string;
    }>(redisKey);

    if (!codeData) {
      console.error('[OAuth Token] Invalid or expired code', { code });
      return NextResponse.json({ error: 'invalid_grant' }, { status: 400 });
    }

    // Ensure the code matches the client requesting it
    if (codeData.clientId !== client_id) {
      console.error('[OAuth Token] Code client_id mismatch', {
        storedClientId: codeData.clientId,
        receivedClientId: client_id,
      });
      return NextResponse.json({ error: 'invalid_grant' }, { status: 400 });
    }

    // The code is single-use, so delete it immediately
    await redis.del(redisKey);

    // 4. Return our MCP_SECRET as the access token
    const mcpSecret = process.env.MCP_SECRET;
    if (!mcpSecret) {
      console.error('MCP_SECRET is not configured');
      return NextResponse.json({ error: 'server_error' }, { status: 500 });
    }

    return NextResponse.json({
      access_token: mcpSecret,
      token_type: 'bearer',
      // We set a long expiration since our MCP secret is effectively static
      expires_in: 31536000, // 1 year in seconds
    });
  } catch (error) {
    console.error('OAuth Token Error:', error);
    return NextResponse.json({ error: 'server_error' }, { status: 500 });
  }
}

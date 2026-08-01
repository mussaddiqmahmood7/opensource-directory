import { NextResponse } from 'next/server';
import { Redis } from '@upstash/redis';

export async function POST(request: Request) {
  try {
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

    const { grant_type, code, client_id, client_secret } = body;

    // 1. Basic validation
    if (grant_type !== 'authorization_code') {
      return NextResponse.json(
        { error: 'unsupported_grant_type' },
        { status: 400 }
      );
    }

    if (!code || !client_id || !client_secret) {
      return NextResponse.json({ error: 'invalid_request' }, { status: 400 });
    }

    // 2. Validate client credentials
    const expectedClientId = process.env.OAUTH_CLIENT_ID;
    const expectedClientSecret = process.env.OAUTH_CLIENT_SECRET;

    if (
      !expectedClientId ||
      !expectedClientSecret ||
      client_id !== expectedClientId ||
      client_secret !== expectedClientSecret
    ) {
      return NextResponse.json({ error: 'invalid_client' }, { status: 401 });
    }

    // 3. Verify the authorization code in Redis
    const redis = Redis.fromEnv();
    const redisKey = `oauth:code:${code}`;
    const codeData = await redis.get<{
      clientId: string;
      redirectUri: string;
    }>(redisKey);

    if (!codeData) {
      return NextResponse.json({ error: 'invalid_grant' }, { status: 400 });
    }

    // Ensure the code matches the client requesting it
    if (codeData.clientId !== client_id) {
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

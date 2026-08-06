import { NextResponse } from 'next/server';

export async function GET(req: Request) {
  const origin = new URL(req.url).origin;
  const tokenMethods = process.env.OAUTH_CLIENT_SECRET
    ? ['client_secret_basic', 'client_secret_post']
    : ['none'];

  return NextResponse.json({
    issuer: origin,
    authorization_endpoint: `${origin}/api/mcp/oauth/authorize`,
    token_endpoint: `${origin}/api/mcp/oauth/token`,
    response_types_supported: ['code'],
    grant_types_supported: ['authorization_code', 'refresh_token'],
    code_challenge_methods_supported: ['S256'],
    token_endpoint_auth_methods_supported: tokenMethods,
    scopes_supported: ['tilobox:write'],
  });
}

export async function HEAD() {
  return new NextResponse(null, { status: 200 });
}

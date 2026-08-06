import { NextResponse } from 'next/server';

export async function GET(req: Request) {
  console.log('[WELL-KNOWN] /oauth-authorization-server accessed:', req.url);
  const origin = new URL(req.url).origin;

  return NextResponse.json({
    issuer: origin,
    authorization_endpoint: `${origin}/api/mcp/oauth/authorize`,
    token_endpoint: `${origin}/api/mcp/oauth/token`,
    response_types_supported: ['code'],
    grant_types_supported: ['authorization_code'],
    code_challenge_methods_supported: ['S256'],
    scopes_supported: ['write'],
  });
}

export async function HEAD() {
  return new NextResponse(null, { status: 200 });
}

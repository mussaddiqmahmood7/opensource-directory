import { NextResponse } from 'next/server';

export async function GET(req: Request) {
  console.log('[WELL-KNOWN] /openid-configuration accessed:', req.url);
  const origin = new URL(req.url).origin;

  return NextResponse.json({
    issuer: origin,
    authorization_endpoint: `${origin}/api/mcp/oauth/authorize`,
    token_endpoint: `${origin}/api/mcp/oauth/token`,
    scopes_supported: ['write'],
    response_types_supported: ['code'],
  });
}

export async function HEAD() {
  return new NextResponse(null, { status: 200 });
}

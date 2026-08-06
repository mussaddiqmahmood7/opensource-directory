import { NextResponse } from 'next/server';

export async function GET(req: Request) {
  const origin = new URL(req.url).origin;

  return NextResponse.json({
    issuer: origin,
    authorization_endpoint: `${origin}/api/mcp/oauth/authorize`,
    token_endpoint: `${origin}/api/mcp/oauth/token`,
    scopes_supported: ['tilobox:write'],
    response_types_supported: ['code'],
    grant_types_supported: ['authorization_code'],
    code_challenge_methods_supported: ['S256'],
  });
}

export async function HEAD() {
  return new NextResponse(null, { status: 200 });
}

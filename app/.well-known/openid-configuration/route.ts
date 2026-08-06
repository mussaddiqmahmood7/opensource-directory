import { NextResponse } from 'next/server';

/**
 * Compatibility discovery document for clients that probe OpenID Connect first.
 * TiloBox does not issue ID tokens; OAuth authorization-server metadata remains
 * the authoritative document for the MCP connection.
 */
export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const origin = new URL(request.url).origin;
  return NextResponse.json(
    {
      issuer: origin,
      authorization_endpoint: `${origin}/api/mcp/oauth/authorize`,
      token_endpoint: `${origin}/api/mcp/oauth/token`,
      response_types_supported: ['code'],
      grant_types_supported: ['authorization_code', 'refresh_token'],
      code_challenge_methods_supported: ['S256'],
      token_endpoint_auth_methods_supported: [
        'client_secret_basic',
        'client_secret_post',
      ],
      scopes_supported: ['tilobox:read', 'tilobox:write'],
    },
    { headers: { 'Cache-Control': 'public, max-age=300' } }
  );
}

export function HEAD() {
  return new NextResponse(null, { status: 200 });
}

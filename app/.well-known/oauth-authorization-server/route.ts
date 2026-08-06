import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, HEAD, OPTIONS',
};

export async function GET(request: Request) {
  const origin = new URL(request.url).origin;
  console.info('OAuth Discovery: authorization-server metadata requested', {
    url: request.url,
    method: request.method,
    headers: Object.fromEntries(request.headers.entries()),
    returnedIssuer: origin,
  });

  return NextResponse.json(
    {
      issuer: origin,
      authorization_endpoint: `${origin}/api/mcp/oauth/authorize`,
      token_endpoint: `${origin}/api/mcp/oauth/token`,
      response_types_supported: ['code'],
      response_modes_supported: ['query'],
      grant_types_supported: ['authorization_code', 'refresh_token'],
      code_challenge_methods_supported: ['S256'],
      token_endpoint_auth_methods_supported: [
        'client_secret_basic',
        'client_secret_post',
      ],
      scopes_supported: ['tilobox:read', 'tilobox:write'],
    },
    { headers: { 'Cache-Control': 'public, max-age=300', ...corsHeaders } }
  );
}

export function HEAD() {
  return new NextResponse(null, { status: 200, headers: corsHeaders });
}

export function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: corsHeaders });
}

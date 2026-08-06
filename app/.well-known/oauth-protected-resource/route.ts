import { NextResponse } from 'next/server';
import { MCP_PATH, MCP_SCOPE_READ, MCP_SCOPE_WRITE } from '@/lib/mcp/auth';

export const dynamic = 'force-dynamic';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, HEAD, OPTIONS',
};

export async function GET(request: Request) {
  const origin = new URL(request.url).origin;
  console.info('OAuth Discovery: protected-resource metadata requested', {
    url: request.url,
    method: request.method,
    headers: Object.fromEntries(request.headers.entries()),
    returnedResource: `${origin}${MCP_PATH}`,
  });

  return NextResponse.json(
    {
      resource: `${origin}${MCP_PATH}`,
      authorization_servers: [origin],
      bearer_methods_supported: ['header'],
      scopes_supported: [MCP_SCOPE_READ, MCP_SCOPE_WRITE],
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

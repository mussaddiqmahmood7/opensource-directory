import { NextResponse } from 'next/server';
import { MCP_PATH, MCP_SCOPE_READ, MCP_SCOPE_WRITE } from '@/lib/mcp/auth';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const origin = new URL(request.url).origin;
  return NextResponse.json(
    {
      resource: `${origin}${MCP_PATH}`,
      authorization_servers: [origin],
      bearer_methods_supported: ['header'],
      scopes_supported: [MCP_SCOPE_READ, MCP_SCOPE_WRITE],
    },
    { headers: { 'Cache-Control': 'public, max-age=300' } }
  );
}

export function HEAD() {
  return new NextResponse(null, { status: 200 });
}

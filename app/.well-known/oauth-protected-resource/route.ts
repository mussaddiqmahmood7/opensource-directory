import { NextResponse } from 'next/server';

export async function GET(req: Request) {
  console.log('[WELL-KNOWN] /oauth-protected-resource GET accessed:', req.url);
  const origin = new URL(req.url).origin;

  return NextResponse.json({
    resource: origin,
    authorization_servers: [origin],
    bearer_methods_supported: ['header'],
    scopes_supported: ['write'],
  });
}

export async function HEAD(req: Request) {
  console.log('[WELL-KNOWN] /oauth-protected-resource HEAD accessed:', req.url);
  return new NextResponse(null, { status: 200 });
}

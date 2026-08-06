import { NextResponse } from 'next/server';

export async function GET(req: Request) {
  const origin = new URL(req.url).origin;

  return NextResponse.json({
    resource: origin,
    authorization_servers: [origin],
    bearer_methods_supported: ['header'],
    scopes_supported: ['write'],
  });
}

export async function HEAD() {
  return new NextResponse(null, { status: 200 });
}

import { NextResponse } from 'next/server';

/** The former generic endpoint is intentionally retired; use the documented unique endpoint. */
export function GET() {
  return NextResponse.json(
    { error: 'not_found' },
    { status: 404, headers: { 'Cache-Control': 'no-store' } }
  );
}

export const POST = GET;

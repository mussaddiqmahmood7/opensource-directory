import crypto from 'crypto';
import { NextRequest, NextResponse } from 'next/server';
import { redis } from '@/lib/redis';

const VISITOR_COOKIE = 'tilobox_visitor';
const TWO_DAYS = 60 * 60 * 48;

export async function POST(request: NextRequest) {
  try {
    const body: unknown = await request.json();
    const slug =
      typeof body === 'object' && body !== null && 'slug' in body
        ? (body as { slug?: unknown }).slug
        : null;
    if (typeof slug !== 'string' || !/^[a-z0-9-]{1,100}$/.test(slug)) {
      return NextResponse.json(
        { success: false, error: 'Invalid slug' },
        { status: 400 }
      );
    }

    const existingVisitor = request.cookies.get(VISITOR_COOKIE)?.value;
    const visitorId = existingVisitor ?? crypto.randomUUID();
    const day = new Date().toISOString().slice(0, 10);
    const firstVisit = await redis.set(
      `visit-dedupe:${day}:${slug}:${visitorId}`,
      1,
      { nx: true, ex: TWO_DAYS }
    );
    if (firstVisit) await redis.incr(`clicks:${slug}`);

    const response = NextResponse.json({
      success: true,
      counted: Boolean(firstVisit),
    });
    if (!existingVisitor) {
      response.cookies.set(VISITOR_COOKIE, visitorId, {
        httpOnly: true,
        sameSite: 'lax',
        secure: process.env.NODE_ENV === 'production',
        path: '/',
        maxAge: 60 * 60 * 24 * 365,
      });
    }
    return response;
  } catch (error) {
    console.error('Visit tracking failed', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}

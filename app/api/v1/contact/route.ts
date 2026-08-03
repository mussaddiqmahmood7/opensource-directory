import { NextResponse } from 'next/server';
import { Ratelimit } from '@upstash/ratelimit';
import { z } from 'zod';
import { db } from '@/db';
import { contactMessages } from '@/db/schema';
import { redis } from '@/lib/redis';

const contactRatelimit = new Ratelimit({
  redis,
  limiter: Ratelimit.slidingWindow(5, '1 h'),
  analytics: false,
});

const ContactSchema = z
  .object({
    name: z.string().trim().min(2).max(80),
    email: z.string().trim().toLowerCase().email().max(254),
    subject: z.enum([
      'listing-correction',
      'product-feedback',
      'partnership',
      'other',
    ]),
    message: z.string().trim().min(10).max(2000),
    company: z.string().max(120).optional().default(''),
  })
  .strict();

function isAllowedOrigin(request: Request) {
  const origin = request.headers.get('origin');
  if (!origin) return process.env.NODE_ENV !== 'production';

  try {
    const hostname = new URL(origin).hostname.toLowerCase();
    const deploymentHost = process.env.VERCEL_URL?.split(':')[0].toLowerCase();

    return (
      hostname === 'tilobox.com' ||
      hostname.endsWith('.tilobox.com') ||
      hostname === 'localhost' ||
      hostname === '127.0.0.1' ||
      hostname === deploymentHost
    );
  } catch {
    return false;
  }
}

function getClientIp(request: Request) {
  const forwardedFor = request.headers.get('x-forwarded-for');
  return forwardedFor?.split(',')[0]?.trim() || '127.0.0.1';
}

export async function POST(request: Request) {
  try {
    if (!isAllowedOrigin(request)) {
      return NextResponse.json({ error: 'Invalid origin.' }, { status: 403 });
    }

    if (!request.headers.get('content-type')?.includes('application/json')) {
      return NextResponse.json(
        { error: 'Content type must be application/json.' },
        { status: 415 }
      );
    }

    const contentLength = Number(request.headers.get('content-length') || 0);
    if (contentLength > 16_384) {
      return NextResponse.json(
        { error: 'Request is too large.' },
        { status: 413 }
      );
    }

    const parsed = ContactSchema.safeParse(await request.json());
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Please check the form fields and try again.' },
        { status: 400 }
      );
    }

    if (parsed.data.company) {
      return NextResponse.json({ success: true }, { status: 202 });
    }

    const hasRedisConfig = Boolean(
      process.env.REDIS_URL ||
      (process.env.UPSTASH_REDIS_REST_URL &&
        process.env.UPSTASH_REDIS_REST_TOKEN)
    );

    if (hasRedisConfig) {
      try {
        const { success } = await contactRatelimit.limit(
          `contact_${getClientIp(request)}`
        );
        if (!success) {
          return NextResponse.json(
            { error: 'Too many messages. Please try again later.' },
            { status: 429 }
          );
        }
      } catch (error) {
        console.error('Contact rate-limit error:', error);
        if (process.env.NODE_ENV === 'production') {
          return NextResponse.json(
            { error: 'Contact is temporarily unavailable. Please try again.' },
            { status: 503 }
          );
        }
      }
    }

    const { name, email, subject, message } = parsed.data;
    await db.insert(contactMessages).values({
      name,
      email,
      subject,
      message,
      status: 'unread',
    });

    return NextResponse.json({ success: true }, { status: 201 });
  } catch (error) {
    console.error('Contact submission error:', error);
    return NextResponse.json(
      { error: 'We could not send your message. Please try again.' },
      { status: 500 }
    );
  }
}

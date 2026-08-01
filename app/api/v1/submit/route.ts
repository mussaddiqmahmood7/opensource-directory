import { NextResponse } from 'next/server';
import { db } from '@/db';
import { submissions } from '@/db/schema';
import { z } from 'zod';
import { Ratelimit } from '@upstash/ratelimit';
import { redis } from '@/lib/redis';

// Create a new ratelimiter, that allows 5 requests per 1 hour
const ratelimit = new Ratelimit({
  redis,
  limiter: Ratelimit.slidingWindow(5, '1 h'),
  analytics: false,
});

const SubmitSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  githubUrl: z.string().url('Invalid GitHub URL'),
  websiteUrl: z.string().url().optional().or(z.literal('')),
  submittedBy: z.string().email().optional().or(z.literal('')),
  note: z.string().optional(),
  turnstileToken: z.string().min(1, 'Turnstile token is required'),
});

export async function POST(req: Request) {
  try {
    // 1. Origin check (defense in depth)
    const origin = req.headers.get('origin');
    if (
      origin &&
      !origin.includes('tilobox.com') &&
      !origin.includes('localhost')
    ) {
      return NextResponse.json({ error: 'Invalid origin' }, { status: 403 });
    }

    // 2. IP Rate Limiting
    const ip = req.headers.get('x-forwarded-for') || '127.0.0.1';
    const { success } = await ratelimit.limit(`submit_${ip}`);

    if (!success) {
      return NextResponse.json({ error: 'Too many requests' }, { status: 429 });
    }

    // 3. Parse JSON
    const body = await req.json();

    // 4. Validate payload
    const parsed = SubmitSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid data', details: parsed.error.format() },
        { status: 400 }
      );
    }

    const { name, githubUrl, websiteUrl, submittedBy, note, turnstileToken } =
      parsed.data;

    // 5. Cloudflare Turnstile Verification
    const turnstileSecret = process.env.TURNSTILE_SECRET_KEY;
    if (turnstileSecret) {
      const formData = new FormData();
      formData.append('secret', turnstileSecret);
      formData.append('response', turnstileToken);

      const turnstileRes = await fetch(
        'https://challenges.cloudflare.com/turnstile/v0/siteverify',
        {
          method: 'POST',
          body: formData,
        }
      );

      const turnstileData = await turnstileRes.json();

      if (!turnstileData.success) {
        return NextResponse.json(
          { error: 'Turnstile verification failed' },
          { status: 403 }
        );
      }
    } else {
      console.warn(
        'TURNSTILE_SECRET_KEY is not set. Skipping verification for local dev.'
      );
    }

    // 6. Insert into database
    await db.insert(submissions).values({
      name,
      githubUrl,
      websiteUrl: websiteUrl || null,
      submittedBy: submittedBy || null,
      note: note || null,
      status: 'pending',
    });

    return NextResponse.json({ success: true }, { status: 201 });
  } catch (error) {
    console.error('Submission error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

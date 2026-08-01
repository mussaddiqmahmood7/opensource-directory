import { NextRequest, NextResponse } from 'next/server';
import { eq, sql } from 'drizzle-orm';
import { db } from '@/db';
import { listings } from '@/db/schema';
import { redis } from '@/lib/redis';

export async function POST(request: NextRequest) {
  try {
    // Basic protection against public abuse
    const authHeader = request.headers.get('authorization');
    const secret = process.env.CRON_SECRET || process.env.MCP_SECRET;

    if (!secret || authHeader !== `Bearer ${secret}`) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // 1. Get all click keys
    const keys = await redis.keys('clicks:*');

    if (keys.length === 0) {
      return NextResponse.json({ success: true, processed: 0 });
    }

    // 2. Fetch the values for all keys
    const values = await redis.mget<number[]>(...keys);

    // 3. Process each key and update the database
    let processed = 0;

    for (let i = 0; i < keys.length; i++) {
      const key = keys[i];
      const count = values[i];

      if (!count || count <= 0) continue;

      // Extract slug from clicks:{slug}
      const slug = key.replace('clicks:', '');

      // Update postgres via Drizzle
      await db
        .update(listings)
        .set({
          visitCount: sql`${listings.visitCount} + ${count}`,
        })
        .where(eq(listings.slug, slug));

      processed++;
    }

    // 4. Delete the processed keys from Redis
    if (keys.length > 0) {
      await redis.del(...keys);
    }

    return NextResponse.json({ success: true, processed });
  } catch (error) {
    console.error('Error flushing clicks:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}

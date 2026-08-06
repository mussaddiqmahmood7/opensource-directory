import { type NextRequest } from 'next/server';
import { updateSession } from '@/lib/supabase/middleware';

export async function proxy(request: NextRequest) {
  return await updateSession(request);
}

export const config = {
  // Public pages do not need an auth round trip. Admin requests still refresh
  // and validate the Supabase session before rendering protected content.
  matcher: ['/admin/:path*'],
};

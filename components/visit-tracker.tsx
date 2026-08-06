'use client';

import { useEffect } from 'react';

export function VisitTracker({ slug }: { slug: string }) {
  useEffect(() => {
    fetch('/api/v1/track-click', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ slug }),
      credentials: 'same-origin',
      keepalive: true,
    }).catch(() => undefined);
  }, [slug]);

  return null;
}

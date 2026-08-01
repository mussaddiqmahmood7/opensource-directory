'use client';

import { useState } from 'react';
import Image from 'next/image';

interface ToolLogoProps {
  name: string;
  imageUrl: string | null;
  size?: number;
}

export function ToolLogo({ name, imageUrl, size = 64 }: ToolLogoProps) {
  const [hasError, setHasError] = useState(false);
  const initial = name.charAt(0).toUpperCase();

  if (!imageUrl || hasError) {
    return (
      <div
        className="bg-primary/10 text-primary flex shrink-0 items-center justify-center rounded-xl font-bold"
        style={{ width: size, height: size, fontSize: size * 0.4 }}
        aria-label={`${name} logo`}
      >
        {initial}
      </div>
    );
  }

  const isUnoptimized = !imageUrl.includes('opengraph.githubassets.com');

  return (
    <Image
      src={imageUrl}
      alt={`${name} logo`}
      width={size}
      height={size}
      className="shrink-0 rounded-xl object-cover"
      onError={() => setHasError(true)}
      unoptimized={isUnoptimized}
    />
  );
}

'use client';

import { useState } from 'react';
import Image from 'next/image';

interface ToolLogoProps {
  name: string;
  imageUrl: string | null;
  size?: number;
  variant?: 'square' | 'preview';
}

export function ToolLogo({
  name,
  imageUrl,
  size = 64,
  variant = 'square',
}: ToolLogoProps) {
  const [hasError, setHasError] = useState(false);
  const initial = name.charAt(0).toUpperCase();
  const isPreview = variant === 'preview';

  if (!imageUrl || hasError) {
    if (isPreview) {
      return (
        <div
          className="border-border bg-muted/45 flex aspect-[1.9/1] w-full items-center justify-center overflow-hidden rounded-xl border"
          aria-label={`${name} preview`}
        >
          <div className="flex flex-col items-center gap-2">
            <span className="bg-primary text-primary-foreground premium-shadow flex size-20 items-center justify-center rounded-2xl text-4xl font-black">
              {initial}
            </span>
            <span className="text-foreground text-sm font-bold">{name}</span>
          </div>
        </div>
      );
    }

    return (
      <div
        className="bg-primary text-primary-foreground premium-shadow flex shrink-0 items-center justify-center rounded-xl font-black"
        style={{ width: size, height: size, fontSize: size * 0.5 }}
        aria-label={`${name} logo`}
      >
        {initial}
      </div>
    );
  }

  if (isPreview) {
    return (
      <span className="border-border bg-muted/35 relative block aspect-[1.9/1] w-full overflow-hidden rounded-xl border">
        <Image
          src={imageUrl}
          alt={`${name} project preview`}
          width={1200}
          height={600}
          sizes="(max-width: 767px) calc(100vw - 3rem), 22rem"
          className="h-full w-full object-contain"
          onError={() => setHasError(true)}
          unoptimized
          priority
        />
      </span>
    );
  }

  return (
    <span
      className="relative block shrink-0 overflow-hidden rounded-xl"
      style={{ width: size, height: size }}
    >
      <Image
        src={imageUrl}
        alt={`${name} logo`}
        fill
        sizes={`${size}px`}
        className="object-cover"
        onError={() => setHasError(true)}
        unoptimized
      />
    </span>
  );
}

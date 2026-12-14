'use client';

import React, { useState, type CSSProperties } from 'react';
import { cn } from '@/lib/utils';

const SILHOUETTE = '/figurinhas/silhueta.webp';

const SIZES = {
  sm: 'size-10',
  md: 'size-14',
  lg: 'size-20',
} as const;

interface PlayerPhotoProps {
  name: string;
  photo?: string;
  size: keyof typeof SIZES;
  className?: string;
  style?: CSSProperties;
}

export function PlayerPhoto({
  name,
  photo,
  size,
  className,
  style,
}: PlayerPhotoProps) {
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  const activePhoto = photo && photo !== failedUrl ? photo : null;

  return (
    <span
      style={style}
      className={cn(
        'relative block shrink-0 overflow-hidden bg-paper-soft',
        SIZES[size],
        className,
      )}
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- export estático, sem otimizador */}
      <img
        src={activePhoto ?? SILHOUETTE}
        alt={name}
        loading="lazy"
        decoding="async"
        className={cn(
          'size-full',
          activePhoto ? 'object-cover' : 'object-contain',
        )}
        onError={activePhoto ? () => setFailedUrl(activePhoto) : undefined}
      />
    </span>
  );
}

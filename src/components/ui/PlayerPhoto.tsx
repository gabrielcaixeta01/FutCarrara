'use client';

import React, { useEffect, useState } from 'react';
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
}

export function PlayerPhoto({ name, photo, size, className }: PlayerPhotoProps) {
  const [photoRequest, setPhotoRequest] = useState<{
    url: string;
    failed: boolean;
  } | null>(null);

  useEffect(() => {
    setPhotoRequest(photo ? { url: photo, failed: false } : null);
  }, [photo]);

  const activePhoto =
    photo && photoRequest?.url === photo && !photoRequest.failed ? photo : null;

  return (
    <span
      className={cn(
        'relative block shrink-0 overflow-hidden bg-paper-soft',
        SIZES[size],
        className,
      )}
    >
      <img
        src={activePhoto ?? SILHOUETTE}
        alt={name}
        loading="lazy"
        decoding="async"
        className={cn(
          'size-full',
          activePhoto ? 'object-cover' : 'object-contain',
        )}
        onError={
          activePhoto
            ? () => setPhotoRequest({ url: activePhoto, failed: true })
            : undefined
        }
      />
    </span>
  );
}

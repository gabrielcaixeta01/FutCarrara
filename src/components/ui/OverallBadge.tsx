import React from 'react';
import { tierOf } from '@/lib/cards';
import { cn } from '@/lib/utils';

interface OverallBadgeProps {
  overall: number;
  className?: string;
}

const TIER_COLORS = {
  bronze: 'text-[#70451f]',
  prata: 'text-[#51565b]',
  ouro: 'text-[#815c00]',
} as const;

export function OverallBadge({ overall, className }: OverallBadgeProps) {
  const tier = tierOf(overall);

  return (
    <span
      className={cn(
        'inline-flex items-center justify-center font-mono font-bold tabular-nums',
        TIER_COLORS[tier],
        className,
      )}
      role="img"
      aria-label={`Overall ${overall}`}
      title={`Overall ${overall}`}
    >
      {overall}
    </span>
  );
}

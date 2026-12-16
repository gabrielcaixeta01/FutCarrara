'use client';

import { tierOf } from '@/lib/cards';
import { MAX_OVERALL, MIN_OVERALL } from '@/lib/skillSlider';
import { cn } from '@/lib/utils';

interface Props {
  /** Overall escolhido. */
  value: number;
  onChange: (overall: number) => void;
  ariaLabel?: string;
}

const TIER_ACCENT = {
  'bronze-inferior': 'accent-[#70451f]',
  'bronze-superior': 'accent-[#70451f]',
  'prata-inferior': 'accent-[#51565b]',
  'prata-superior': 'accent-[#51565b]',
  'ouro-inferior': 'accent-[#815c00]',
  'ouro-superior': 'accent-[#815c00]',
} as const;

/** Slider de overall, de 1 em 1. O skill do sorteio sai de `skillForOverall`. */
export function OverallSlider({
  value,
  onChange,
  ariaLabel = 'Overall',
}: Props) {
  return (
    <div className="flex items-center gap-3">
      <input
        type="range"
        min={MIN_OVERALL}
        max={MAX_OVERALL}
        step={1}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        aria-label={ariaLabel}
        aria-valuetext={`Overall ${value}`}
        className={cn('h-8 min-w-0 flex-1', TIER_ACCENT[tierOf(value)])}
      />
      <span className="w-8 text-right font-mono text-sm font-bold tabular-nums text-ink">
        {value}
      </span>
    </div>
  );
}

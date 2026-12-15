'use client';

import type { Skill } from '@/types';
import { defaultOverall, tierOfSkill } from '@/lib/cards';
import { indexToSkill, skillToIndex } from '@/lib/skillSlider';
import { cn } from '@/lib/utils';

interface Props {
  value: Skill;
  onChange: (skill: Skill) => void;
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

/** Slider de 11 posições (skill ascendente), rotulado pelo overall padrão. */
export function OverallSlider({
  value,
  onChange,
  ariaLabel = 'Overall',
}: Props) {
  const overall = defaultOverall(value);
  return (
    <div className="flex items-center gap-3">
      <input
        type="range"
        min={0}
        max={10}
        step={1}
        value={skillToIndex(value)}
        onChange={(e) => onChange(indexToSkill(Number(e.target.value)))}
        aria-label={ariaLabel}
        aria-valuetext={`Overall ${overall}`}
        className={cn('h-8 min-w-0 flex-1', TIER_ACCENT[tierOfSkill(value)])}
      />
      <span className="w-8 text-right font-mono text-sm font-bold tabular-nums text-ink">
        {overall}
      </span>
    </div>
  );
}

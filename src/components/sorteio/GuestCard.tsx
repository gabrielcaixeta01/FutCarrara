'use client';

import { X } from 'lucide-react';
import type { Player, Skill } from '@/types';
import { defaultOverall } from '@/lib/cards';
import { OverallBadge } from '@/components/ui/OverallBadge';
import { OverallSlider } from '@/components/ui/OverallSlider';
import { PlayerPhoto } from '@/components/ui/PlayerPhoto';

interface Props {
  guest: Player;
  onSkill: (skill: Skill) => void;
  onRemove: () => void;
}

/** Card de visitante: silhueta, overall e slider pra reajustar (aceita meio ponto). */
export function GuestCard({ guest, onSkill, onRemove }: Props) {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-field bg-field/10 px-3 py-2.5">
      <PlayerPhoto
        name={guest.name}
        photo={guest.photo}
        size="sm"
        className="rounded-full"
      />
      <div className="min-w-0 flex-1 space-y-1">
        <div className="flex flex-wrap items-center gap-2">
          <span className="truncate font-medium text-ink">{guest.name}</span>
          <span className="rounded-full bg-field/20 px-2 py-0.5 text-xs font-medium text-field">
            visitante
          </span>
          <OverallBadge overall={defaultOverall(guest.skill)} />
        </div>
        <OverallSlider
          value={guest.skill}
          onChange={onSkill}
          ariaLabel={`Overall de ${guest.name}`}
        />
      </div>

      <button
        type="button"
        onClick={onRemove}
        aria-label={`Remover visitante ${guest.name}`}
        className="flex size-11 shrink-0 items-center justify-center rounded-xl text-ink-soft transition-colors hover:bg-ball/15 hover:text-ball focus:outline-none focus-visible:ring-2 focus-visible:ring-red-400"
      >
        <X className="size-5" />
      </button>
    </div>
  );
}

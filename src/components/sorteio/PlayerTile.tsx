'use client';

import { Check } from 'lucide-react';
import { cn } from '@/lib/utils';

interface Props {
  name: string;
  selected: boolean;
  onToggle: () => void;
}

/** Tile de jogador no grid de seleção. Selecionado = preenchido de verde:
    quem já foi marcado se enxerga de longe, sem ler tile por tile. */
export function PlayerTile({ name, selected, onToggle }: Props) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={selected}
      className={cn(
        'relative flex min-h-16 items-center justify-center rounded-xl border p-3 text-center text-sm font-medium transition-all active:scale-[0.96] focus:outline-none focus-visible:ring-2',
        selected
          ? 'border-field bg-field font-semibold text-paper shadow-[0_6px_18px_-6px_rgba(45,212,191,0.45)] focus-visible:ring-field-soft'
          : 'border-line bg-paper-soft text-ink hover:border-ink-soft/40 focus-visible:ring-ink-soft',
      )}
    >
      {selected && (
        <Check
          className="absolute right-1.5 top-1.5 size-4 text-paper/70"
          strokeWidth={3}
        />
      )}
      <span className="line-clamp-2 wrap-break-word">{name}</span>
    </button>
  );
}

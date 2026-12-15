'use client';

import { Shuffle } from 'lucide-react';
import type { Club } from '@/lib/teams';

interface Props {
  starters: [number, number];
  /** Próximo time a entrar. Ausente quando não há times de fora. */
  next?: number;
  /** Clubes sorteados, na ordem dos times. Indexadas por número do time. */
  clubs: Club[];
  onReroll: () => void;
}

/** Destaque de quem começa + re-sorteio só dos starters (times intactos). */
export function StartersBanner({ starters, next, clubs, onReroll }: Props) {
  const [a, b] = starters;
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-field/40 bg-field/10 px-4 py-3">
      <div className="space-y-0.5">
        <p className="text-sm text-ink">
          <span className="font-semibold text-field">Começam:</span>{' '}
          {clubs[a]?.name} × {clubs[b]?.name}
        </p>
        {next !== undefined && (
          <p className="text-xs text-ink-soft">
            Próximo a entrar: {clubs[next]?.name}
          </p>
        )}
      </div>
      <button
        type="button"
        onClick={onReroll}
        className="flex items-center gap-1.5 text-sm text-ink-soft transition-colors hover:text-field focus:outline-none focus-visible:ring-2 focus-visible:ring-field focus-visible:rounded"
      >
        <Shuffle className="size-4" />
        sortear quem começa
      </button>
    </div>
  );
}

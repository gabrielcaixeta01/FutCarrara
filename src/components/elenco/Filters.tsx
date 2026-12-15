'use client';

import { LEVELS_DESC, levelName, type Level } from '@/lib/levels';
import { cn } from '@/lib/utils';

interface Props {
  /** Contagem por nível base dentro do contexto atual (nome). */
  levelCounts: Record<Level, number>;
  selectedLevels: Set<Level>;
  onToggleLevel: (level: Level) => void;
}

export function Filters({
  levelCounts,
  selectedLevels,
  onToggleLevel,
}: Props) {
  return (
    <div className="space-y-3">
      <div
        role="group"
        aria-label="Filtrar por nível"
        className="flex flex-wrap gap-2"
      >
        {LEVELS_DESC.map((level) => {
          const count = levelCounts[level];
          const selected = selectedLevels.has(level);
          return (
            <button
              key={level}
              type="button"
              onClick={() => onToggleLevel(level)}
              disabled={count === 0 && !selected}
              aria-pressed={selected}
              className={cn(
                'flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm transition-all active:scale-[0.96] disabled:opacity-40',
                selected
                  ? 'border-field bg-field font-medium text-paper'
                  : 'border-line bg-paper-soft text-ink-soft hover:border-ink-soft/40',
              )}
            >
              {levelName(level)}
              <span
                className={cn(
                  'tabular-nums text-xs',
                  selected ? 'text-paper/70' : 'text-ink-soft/75',
                )}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

    </div>
  );
}

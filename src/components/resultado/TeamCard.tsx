'use client';

import type { Team } from '@/types';
import type { Selecao } from '@/lib/teams';
import { cn } from '@/lib/utils';
import { overallOf } from '@/lib/cards';
import { OverallBadge } from '@/components/ui/OverallBadge';
import { PlayerPhoto } from '@/components/ui/PlayerPhoto';
import { selecaoColor } from './teamColors';

interface Props {
  selecao: Selecao;
  team: Team;
  showLevels: boolean;
  /**
   * Mostra quantos jogadores o time tem. Só liga quando os times do sorteio têm
   * tamanhos diferentes (um 6-6-5) — com todos iguais seria ruído.
   */
  showSize?: boolean;
}

export function TeamCard({ selecao, team, showLevels, showSize }: Props) {
  const color = selecaoColor(selecao.name);

  return (
    <section
      className={cn(
        'overflow-hidden rounded-2xl border bg-paper-soft',
        color.border,
      )}
    >
      {/* Faixa da seleção: bandeira + nome dão identidade ao time no reveal. */}
      <header
        className={cn(
          'flex items-center justify-between gap-2 px-4 py-2.5',
          color.soft,
        )}
      >
        <div className="flex min-w-0 items-center gap-2">
          <span className="text-xl leading-none" aria-hidden>
            {selecao.flag}
          </span>
          <h2
            className={cn(
              'truncate font-display text-lg uppercase tracking-wide',
              color.text,
            )}
          >
            {selecao.name}
          </h2>
        </div>
        <div className="flex shrink-0 items-center gap-2 text-xs font-medium tabular-nums text-ink-soft/80">
          {showSize && <span>{team.players.length} jogadores</span>}
          {showLevels && (
            <span>
              {team.avg.toLocaleString('pt-BR', { maximumFractionDigits: 2 })}
            </span>
          )}
        </div>
      </header>

      <ul className="space-y-1.5 p-4">
        {team.players.map((p) => (
          <li
            key={p.id}
            className="flex items-center justify-between gap-2 text-ink"
          >
            <span className="flex min-w-0 items-center gap-2">
              <PlayerPhoto
                name={p.name}
                photo={p.photo}
                size="sm"
                className="rounded-full"
              />
              <span className="truncate">{p.name}</span>
              {p.guest && (
                <span className="shrink-0 rounded-full bg-field/15 px-1.5 py-0.5 text-xs text-field">
                  visitante
                </span>
              )}
            </span>
            {showLevels && (
              <OverallBadge overall={overallOf(p)} className="text-base" />
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}

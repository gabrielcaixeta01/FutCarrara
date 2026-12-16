'use client';

import type { Team } from '@/types';
import type { Club } from '@/lib/teams';
import { cn } from '@/lib/utils';
import { overallOf, teamOverall } from '@/lib/cards';
import { OverallBadge } from '@/components/ui/OverallBadge';
import { PlayerPhoto } from '@/components/ui/PlayerPhoto';
import { InjuryMark } from '@/components/ui/InjuryMark';
import { clubColor } from './teamColors';

interface Props {
  club: Club;
  team: Team;
  showLevels: boolean;
  /**
   * Mostra quantos jogadores o time tem. Só liga quando os times do sorteio têm
   * tamanhos diferentes (um 6-6-5) — com todos iguais seria ruído.
   */
  showSize?: boolean;
  /** Abre a carta do jogador. Só vale com o overall à mostra. */
  onOpenPlayer: (id: string) => void;
  /** Modo troca: tocar numa linha seleciona o jogador em vez de abrir a carta. */
  swapMode?: boolean;
  selectedId?: string | null;
  onPickPlayer?: (id: string) => void;
}

export function TeamCard({
  club,
  team,
  showLevels,
  showSize,
  onOpenPlayer,
  swapMode,
  selectedId,
  onPickPlayer,
}: Props) {
  const color = clubColor(club.name);

  return (
    <section
      className={cn(
        'overflow-hidden rounded-2xl border bg-paper-soft',
        color.border,
      )}
    >
      {/* Faixa do clube: nome e cor dão identidade ao time no reveal. */}
      <header
        className={cn(
          'flex items-center justify-between gap-2 px-4 py-2.5',
          color.soft,
        )}
      >
        <div className="flex min-w-0 items-center gap-2">
          <h2
            className={cn(
              'truncate font-display text-lg uppercase tracking-wide',
              color.text,
            )}
          >
            {club.name}
          </h2>
        </div>
        <div className="flex shrink-0 items-center gap-2 text-xs font-medium tabular-nums text-ink-soft/80">
          {showSize && <span>{team.players.length} jogadores</span>}
          {showLevels && <span>média {teamOverall(team.players)}</span>}
        </div>
      </header>

      <ul className="space-y-1.5 p-4">
        {team.players.map((p) => {
          const row = (
            <>
              <span className="flex min-w-0 items-center gap-2">
                <PlayerPhoto
                  name={p.name}
                  photo={p.photo}
                  size="sm"
                  className="rounded-full"
                />
                <span className="truncate">{p.name}</span>
                {p.injured && <InjuryMark />}
                {p.guest && (
                  <span className="shrink-0 rounded-full bg-field/15 px-1.5 py-0.5 text-xs text-field">
                    visitante
                  </span>
                )}
              </span>
              {showLevels && (
                <OverallBadge overall={overallOf(p)} className="text-base" />
              )}
            </>
          );
          return (
            <li key={p.id} className="text-ink">
              {/* Com o overall escondido a linha não é clicável: a carta
                  mostraria o número que o admin quis esconder. */}
              {swapMode ? (
                <button
                  type="button"
                  aria-pressed={selectedId === p.id}
                  onClick={() => onPickPlayer?.(p.id)}
                  className={cn(
                    'flex w-full items-center justify-between gap-2 rounded-lg px-1.5 py-1 text-left transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-field',
                    selectedId === p.id
                      ? 'bg-sun/40 ring-2 ring-sun'
                      : 'hover:bg-line/60',
                  )}
                >
                  {row}
                </button>
              ) : showLevels ? (
                <button
                  type="button"
                  onClick={() => onOpenPlayer(p.id)}
                  className="flex w-full items-center justify-between gap-2 rounded-lg text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-field"
                >
                  {row}
                </button>
              ) : (
                <div className="flex items-center justify-between gap-2">
                  {row}
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}

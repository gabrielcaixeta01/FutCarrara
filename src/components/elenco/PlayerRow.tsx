'use client';

import type { Player } from '@/types';
import { levelName } from '@/lib/levels';
import { overallOf } from '@/lib/cards';
import { OverallBadge } from '@/components/ui/OverallBadge';
import { cn } from '@/lib/utils';
import { PlayerPhoto } from '@/components/ui/PlayerPhoto';
import { InjuryMark } from '@/components/ui/InjuryMark';

interface Props {
  player: Player;
  /** Na lista achatada (busca) não há header de grupo — o nome do nível
      entra na própria linha pra ela se explicar sozinha. */
  showLevelName?: boolean;
  onOpen: (id: string) => void;
}

/** Linha do elenco: foto + nome + overall; o toque abre a carta. Vive dentro do
    card do grupo (quem desenha borda e divisórias é a lista, não a linha). */
export function PlayerRow({ player, showLevelName = false, onOpen }: Props) {
  return (
    <li className={cn(!player.active && 'opacity-60')}>
      <button
        type="button"
        onClick={() => onOpen(player.id)}
        className="flex w-full items-center justify-between gap-3 px-3.5 py-3 text-left transition-colors hover:bg-paper-raised active:bg-paper-raised focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-field"
      >
        <PlayerPhoto
          name={player.name}
          photo={player.photo}
          size="sm"
          className="rounded-full"
        />
        <span className="min-w-0 flex-1 truncate text-base font-medium text-ink">
          {player.name}
        </span>
        {player.injured && <InjuryMark />}
        <div className="flex shrink-0 items-center gap-2.5">
          {showLevelName && (
            <span className="text-xs font-medium text-ink-soft">
              {levelName(player.skill)}
            </span>
          )}
          <OverallBadge overall={overallOf(player)} className="text-base" />
        </div>
      </button>
    </li>
  );
}

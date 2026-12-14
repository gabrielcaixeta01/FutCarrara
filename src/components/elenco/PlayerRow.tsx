'use client';

import type { Player } from '@/types';
import { levelLabel } from '@/lib/levels';
import { overallOf } from '@/lib/cards';
import { OverallBadge } from '@/components/ui/OverallBadge';
import { PlayerPhoto } from '@/components/ui/PlayerPhoto';

interface Props {
  player: Player;
  /** Na lista achatada (busca) não há header de grupo — o nome do nível
      entra na própria linha pra ela se explicar sozinha. */
  showLevelName?: boolean;
}

/** Linha do elenco: foto + nome + overall. Vive dentro do card do grupo
    (quem desenha borda e divisórias é a lista, não a linha). */
export function PlayerRow({ player, showLevelName = false }: Props) {
  return (
    <li className="flex items-center justify-between gap-3 px-3.5 py-3">
      <PlayerPhoto
        name={player.name}
        photo={player.photo}
        size="sm"
        className="rounded-full"
      />
      <span className="min-w-0 flex-1 truncate text-base font-medium text-ink">
        {player.name}
      </span>
      <div className="flex shrink-0 items-center gap-2.5">
        {showLevelName && (
          <span className="text-xs font-medium text-ink-soft">
            {levelLabel(player.skill)}
          </span>
        )}
        <OverallBadge overall={overallOf(player)} className="text-base" />
      </div>
    </li>
  );
}

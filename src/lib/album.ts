import type { Player } from '@/types';
import { overallOf } from '@/lib/cards';

/** Ordem do álbum: ativos primeiro por overall decrescente (empate por nome), aposentados no fim. */
export function sortAlbum(players: readonly Player[]): Player[] {
  return [...players].sort((a, b) => {
    if (a.active !== b.active) return a.active ? -1 : 1;
    const diff = overallOf(b) - overallOf(a);
    if (diff !== 0) return diff;
    return a.name.localeCompare(b.name, 'pt-BR');
  });
}

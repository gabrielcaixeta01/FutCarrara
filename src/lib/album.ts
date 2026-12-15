import type { Player } from '@/types';
import { overallOf } from '@/lib/cards';

/** Ordem do álbum: overall decrescente, empate por nome. */
export function sortAlbum(players: readonly Player[]): Player[] {
  return [...players].sort((a, b) => {
    const diff = overallOf(b) - overallOf(a);
    if (diff !== 0) return diff;
    return a.name.localeCompare(b.name, 'pt-BR');
  });
}

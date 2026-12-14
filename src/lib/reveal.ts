/**
 * Ordem da revelação em "pacotinho": em que sequência as cartas caem nos times.
 *
 * É só apresentação. O resultado já vem pronto de `drawTeams`; aqui se decide
 * apenas a ordem de exibição, e ela sai da mesma seed do sorteio (nada de
 * `Math.random()`), então o mesmo sorteio revela sempre igual.
 *
 * A seed é a do sorteio, não a dos starters: re-sortear quem começa não muda a
 * ordem (nem revela de novo); um sorteio novo, sim.
 */
import type { DrawResult } from '@/types';
import { mulberry32, shuffle } from './balance';

export interface RevealSlot {
  /** Índice do time em `result.teams`. */
  team: number;
  /** Índice do jogador em `team.players`. */
  slot: number;
}

/**
 * Permutação de todas as posições `(team, slot)` do resultado.
 * O XOR desacopla esta sequência das outras que usam a mesma seed (o próprio
 * sorteio, as seleções), pra ordem de revelação não ecoar a ordem do sorteio.
 */
export function revealOrder(result: DrawResult): RevealSlot[] {
  const positions: RevealSlot[] = result.teams.flatMap((t, team) =>
    t.players.map((_, slot) => ({ team, slot })),
  );
  const rng = mulberry32((result.seed ^ 0x2c1b3c6d) >>> 0);
  return shuffle(positions, rng);
}

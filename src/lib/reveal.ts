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
import { overallOf } from './cards';

export interface RevealSlot {
  /** Índice do time em `result.teams`. */
  team: number;
  /** Índice do jogador em `team.players`. */
  slot: number;
}

/**
 * Ordem de revelação: um time por vez (cada time tem o seu pacotinho), e dentro
 * do time os jogadores em ordem embaralhada, menos o de maior overall, que fica
 * por último (empate: o último deles no embaralhamento). A ordem dos times também
 * é sorteada (não segue o índice do resultado). Cobre todas as posições
 * `(team, slot)`. O XOR desacopla esta sequência das outras que usam a mesma seed (o próprio
 * sorteio, os clubes), pra ordem de revelação não ecoar a ordem do sorteio.
 */
export function revealOrder(result: DrawResult): RevealSlot[] {
  const rng = mulberry32((result.seed ^ 0x2c1b3c6d) >>> 0);
  const teamOrder = shuffle(
    result.teams.map((_, team) => team),
    rng,
  );
  return teamOrder.flatMap((team) => {
    const players = result.teams[team]?.players ?? [];
    const slots = shuffle(
      players.map((_, slot) => slot),
      rng,
    );
    const overall = (slot: number) => overallOf(players[slot]!);
    let best = 0;
    slots.forEach((slot, i) => {
      if (overall(slot) >= overall(slots[best]!)) best = i;
    });
    slots.push(...slots.splice(best, 1));
    return slots.map((slot) => ({ team, slot }));
  });
}

/** Índices em `result.teams` de quem começa jogando e, com 3+, quem entra depois. */
export interface Matchup {
  home: number;
  away: number;
  next?: number;
}

/**
 * O confronto que fecha a revelação. Com 3+ times sai dos starters sorteados;
 * com 2 não há o que sortear.
 */
export function matchup(result: DrawResult): Matchup | null {
  if (result.teams.length < 2) return null;
  if (!result.starters) return { home: 0, away: 1 };
  const [home, away] = result.starters;
  return { home, away, next: result.next };
}

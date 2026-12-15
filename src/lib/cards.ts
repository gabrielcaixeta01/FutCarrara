/**
 * Carta derivada do jogador. Funções puras: overall e tier saem do `skill`
 * (ou dos seis atributos, quando o jogador tem `stats` declarados à mão).
 */
import type { CardStats, Player, Skill } from '@/types';

export type Tier = 'bronze' | 'prata' | 'ouro';

/** Overall = média simples dos seis atributos, arredondada. */
export function ratingOf(stats: CardStats): number {
  const sum =
    stats.pace +
    stats.shot +
    stats.pass +
    stats.dribble +
    stats.defense +
    stats.physical;
  return Math.round(sum / 6);
}

/** Overall padrão de quem não tem stats: skill 0 → 50, skill 5 → 90. */
export function defaultOverall(skill: Skill): number {
  return Math.round(50 + skill * 8);
}

/** Os seis atributos do jogador, ou seis iguais ao overall padrão. */
export function statsOf(player: Player): CardStats {
  if (player.stats) return player.stats;
  const v = defaultOverall(player.skill);
  return { pace: v, shot: v, pass: v, dribble: v, defense: v, physical: v };
}

export function overallOf(player: Player): number {
  return ratingOf(statsOf(player));
}

/** Média de overall de um time, arredondada. Só exibição: não decide sorteio. */
export function teamOverall(players: readonly Player[]): number {
  if (players.length === 0) return 0;
  const sum = players.reduce((total, p) => total + overallOf(p), 0);
  return Math.round(sum / players.length);
}

/** Régua da moldura: bronze até 64, prata até 74, ouro dali pra cima. */
export function tierOf(overall: number): Tier {
  if (overall <= 64) return 'bronze';
  if (overall <= 74) return 'prata';
  return 'ouro';
}

export function tierOfSkill(skill: Skill): Tier {
  return tierOf(defaultOverall(skill));
}

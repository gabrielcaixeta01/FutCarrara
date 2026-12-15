/**
 * Carta derivada do jogador. Funções puras: overall e tier saem do `skill`
 * (ou dos seis atributos, quando o jogador tem `stats` declarados à mão).
 */
import type { CardStats, Player, Skill } from '@/types';

export type Tier =
  | 'bronze-inferior'
  | 'bronze-superior'
  | 'prata-inferior'
  | 'prata-superior'
  | 'ouro-inferior'
  | 'ouro-superior';

/** Nome de cada moldura. */
export const TIER_LABEL: Record<Tier, string> = {
  'ouro-superior': 'Ouro superior',
  'ouro-inferior': 'Ouro inferior',
  'prata-superior': 'Prata superior',
  'prata-inferior': 'Prata inferior',
  'bronze-superior': 'Bronze superior',
  'bronze-inferior': 'Bronze inferior',
};

/** Do melhor pro pior. */
export const TIERS_DESC: readonly Tier[] = [
  'ouro-superior',
  'ouro-inferior',
  'prata-superior',
  'prata-inferior',
  'bronze-superior',
  'bronze-inferior',
];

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

/**
 * Régua da moldura, calculada em cima da distribuição real do elenco (muita
 * gente entre 77 e 80): bronze inferior até 68, bronze superior até 75, prata
 * inferior até 79, prata superior até 81, ouro inferior até 85, ouro superior
 * dali pra cima.
 */
export function tierOf(overall: number): Tier {
  if (overall <= 68) return 'bronze-inferior';
  if (overall <= 75) return 'bronze-superior';
  if (overall <= 79) return 'prata-inferior';
  if (overall <= 81) return 'prata-superior';
  if (overall <= 85) return 'ouro-inferior';
  return 'ouro-superior';
}

export function tierOfSkill(skill: Skill): Tier {
  return tierOf(defaultOverall(skill));
}

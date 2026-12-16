/**
 * Seletor de overall do visitante: anda de 1 em 1, e cada overall vira o skill
 * que o elenco usa naquela faixa. Assim um visitante "78" entra no sorteio
 * como quem é 78 no grupo. Refaça as faixas se os overalls mudarem muito.
 */
import type { CardStats, Skill } from '@/types';

export const MIN_OVERALL = 66;
export const MAX_OVERALL = 91;
export const START_OVERALL = 78;

/** Maior overall de cada faixa; o skill 5 fica com o que sobra. */
const BANDS: ReadonlyArray<readonly [number, Skill]> = [
  [67, 0.5],
  [68, 1],
  [73, 1.5],
  [76, 2],
  [78, 2.5],
  [80, 3],
  [82, 3.5],
  [85, 4],
  [87, 4.5],
];

export function skillForOverall(overall: number): Skill {
  return BANDS.find(([max]) => overall <= max)?.[1] ?? 5;
}

/** Seis atributos iguais: a carta do visitante mostra o overall escolhido. */
export function flatStats(overall: number): CardStats {
  return {
    pace: overall,
    shot: overall,
    pass: overall,
    dribble: overall,
    defense: overall,
    physical: overall,
  };
}

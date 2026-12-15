/**
 * Identidade dos times: clubes do Brasileirão. É puro flavor — o time é só um grupo
 * balanceado, e o clube é um apelido sorteado. Quais clubes entram (e em
 * qual time) sai de um embaralhamento DETERMINÍSTICO pela seed do sorteio:
 *
 * - mesma seed  → mesmos clubes (tela e WhatsApp sempre batem);
 * - reroll de quem começa NÃO muda a seed → os times mantêm o clube;
 * - só um sorteio novo (seed nova) troca os clubes.
 *
 * As cores de cada clube vivem em components/resultado/teamColors.ts,
 * indexadas por nome (o TypeScript exige uma cor por clube).
 */
import { mulberry32, shuffle } from './balance';

export const CLUBS = [
  { name: 'Flamengo' },
  { name: 'Palmeiras' },
  { name: 'Corinthians' },
  { name: 'São Paulo' },
  { name: 'Santos' },
  { name: 'Vasco' },
  { name: 'Fluminense' },
  { name: 'Botafogo' },
  { name: 'Grêmio' },
  { name: 'Internacional' },
  { name: 'Cruzeiro' },
  { name: 'Atlético-MG' },
] as const;

export type Club = (typeof CLUBS)[number];
export type ClubName = Club['name'];

/**
 * Clubes dos times `0..count-1`, sorteados pela seed. Distintos entre si.
 * A constante do XOR só desacopla essa sequência de outros usos da mesma seed
 * (times e starters usam outras).
 */
export function teamClubs(seed: number, count: number): Club[] {
  const rng = mulberry32((seed ^ 0x5f356495) >>> 0);
  return shuffle(CLUBS, rng).slice(0, count);
}

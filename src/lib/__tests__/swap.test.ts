import { describe, expect, it } from 'vitest';
import type { DrawResult, Player, Team } from '@/types';
import { swapPlayers } from '../swap';

const player = (id: string, skill: number): Player =>
  ({ id, name: id, skill, active: true }) as Player;

const team = (players: Player[]): Team => {
  const total = players.reduce((s, p) => s + p.skill, 0);
  return { players, total, avg: total / players.length };
};

const base = (): DrawResult => ({
  teams: [
    team([player('a', 5), player('b', 3)]),
    team([player('c', 1), player('d', 3)]),
  ],
  seed: 7,
  spread: 4,
  avgSpread: 2,
});

describe('swapPlayers', () => {
  it('troca de time e recalcula totais e spread', () => {
    const r = swapPlayers(base(), 'a', 'c');
    expect(r.teams[0]!.players.map((p) => p.id)).toEqual(['c', 'b']);
    expect(r.teams[1]!.players.map((p) => p.id)).toEqual(['a', 'd']);
    expect(r.teams[0]!.total).toBe(4);
    expect(r.teams[1]!.total).toBe(8);
    expect(r.spread).toBe(4);
    expect(r.avgSpread).toBe(2);
  });

  it('não muta o original e mantém a seed', () => {
    const orig = base();
    const r = swapPlayers(orig, 'b', 'd');
    expect(orig.teams[0]!.players.map((p) => p.id)).toEqual(['a', 'b']);
    expect(r.seed).toBe(7);
  });

  it('ignora mesmo time e ids desconhecidos', () => {
    const orig = base();
    expect(swapPlayers(orig, 'a', 'b')).toBe(orig);
    expect(swapPlayers(orig, 'a', 'zzz')).toBe(orig);
  });
});

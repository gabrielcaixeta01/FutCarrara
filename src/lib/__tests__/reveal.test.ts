import { describe, expect, it } from 'vitest';
import { matchup, revealOrder } from '../reveal';
import type { DrawResult, Player, Skill, Team } from '@/types';

const player = (name: string, skill: Skill): Player => ({
  id: name,
  name,
  skill,
  active: true,
});

const team = (players: Player[]): Team => {
  const total = players.reduce((s, p) => s + p.skill, 0);
  return {
    players,
    total,
    avg: Math.round((total / players.length) * 100) / 100,
  };
};

// 6-6-5: tamanhos diferentes, skills todos distintos dentro de cada faixa.
const RESULT: DrawResult = {
  teams: [
    team([
      player('A1', 5),
      player('A2', 4),
      player('A3', 3),
      player('A4', 2),
      player('A5', 1),
      player('A6', 0),
    ]),
    team([
      player('B1', 4.5),
      player('B2', 3.5),
      player('B3', 2.5),
      player('B4', 1.5),
      player('B5', 0.5),
      player('B6', 3),
    ]),
    team([
      player('C1', 4),
      player('C2', 3),
      player('C3', 2),
      player('C4', 1),
      player('C5', 5),
    ]),
  ],
  seed: 20270101,
  spread: 0,
  avgSpread: 0,
};

const key = (p: { team: number; slot: number }) => `${p.team}:${p.slot}`;

describe('revealOrder', () => {
  it('é uma permutação de todas as posições (team, slot)', () => {
    const order = revealOrder(RESULT);
    const total = RESULT.teams.reduce((n, t) => n + t.players.length, 0);
    expect(order).toHaveLength(total);
    expect(new Set(order.map(key)).size).toBe(total);
    for (const { team: t, slot } of order) {
      expect(RESULT.teams[t]?.players[slot]).toBeDefined();
    }
  });

  it('revela um time inteiro por vez, sem intercalar', () => {
    for (const seed of [RESULT.seed, 1, 2, 3, 42]) {
      const teams = revealOrder({ ...RESULT, seed }).map((p) => p.team);
      // Cada time forma um bloco contíguo: ao trocar de time, não volta a um já visto.
      const seen = new Set<number>();
      teams.forEach((t, i) => {
        if (i > 0 && t !== teams[i - 1]) {
          expect(seen.has(t)).toBe(false);
        }
        seen.add(t);
      });
      expect(seen.size).toBe(RESULT.teams.length);
    }
  });

  it('a ordem dos times varia com a seed (não é sempre 0, 1, 2)', () => {
    const firsts = new Set<number>();
    for (let seed = 1; seed <= 30; seed++) {
      firsts.add(revealOrder({ ...RESULT, seed })[0]!.team);
    }
    expect(firsts.size).toBeGreaterThan(1);
  });

  it('mesma seed → mesma ordem', () => {
    expect(revealOrder(RESULT)).toEqual(revealOrder({ ...RESULT }));
  });

  it('seeds diferentes → ordens diferentes', () => {
    const a = revealOrder(RESULT).map(key).join();
    const b = revealOrder({ ...RESULT, seed: RESULT.seed + 1 })
      .map(key)
      .join();
    expect(a).not.toBe(b);
  });

  it('não depende de starters (re-sortear quem começa não muda a ordem)', () => {
    const withStarters: DrawResult = {
      ...RESULT,
      starters: [2, 0],
      next: 1,
      starterSeed: 9,
    };
    expect(revealOrder(withStarters)).toEqual(revealOrder(RESULT));
  });

  it('não revela em ordem decrescente de skill (não vaza o ranking)', () => {
    for (const seed of [RESULT.seed, 1, 2, 3, 42]) {
      const skills = revealOrder({ ...RESULT, seed }).map(
        ({ team: t, slot }) => RESULT.teams[t]!.players[slot]!.skill,
      );
      const desc = [...skills].sort((x, y) => y - x);
      expect(skills).not.toEqual(desc);
    }
  });

  it('a última carta de cada time varia com a seed', () => {
    const result: DrawResult = {
      ...RESULT,
      teams: [team([player('X', 5), player('Y', 3), player('Z', 1)])],
    };
    const lasts = new Set<number>();
    for (let seed = 1; seed <= 30; seed++) {
      lasts.add(revealOrder({ ...result, seed }).at(-1)!.slot);
    }
    expect(lasts.size).toBeGreaterThan(1);
  });

  it('resultado sem times → ordem vazia', () => {
    expect(revealOrder({ ...RESULT, teams: [] })).toEqual([]);
  });
});

describe('matchup', () => {
  it('com 3+ times usa os starters sorteados e o próximo', () => {
    expect(matchup({ ...RESULT, starters: [2, 0], next: 1 })).toEqual({
      home: 2,
      away: 0,
      next: 1,
    });
  });

  it('com 2 times é um contra o outro, sem próximo', () => {
    expect(matchup({ ...RESULT, teams: RESULT.teams.slice(0, 2) })).toEqual({
      home: 0,
      away: 1,
    });
  });

  it('sem dois times não há confronto', () => {
    expect(matchup({ ...RESULT, teams: RESULT.teams.slice(0, 1) })).toBeNull();
  });
});

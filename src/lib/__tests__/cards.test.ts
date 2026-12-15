import { describe, expect, it } from 'vitest';
import {
  defaultOverall,
  overallOf,
  ratingOf,
  statsOf,
  tierOf,
  tierOfSkill,
  TIERS_DESC,
  type Tier, teamOverall } from '@/lib/cards';
import { ROSTER } from '@/lib/roster';
import { SKILL_VALUES, type Player, type Skill } from '@/types';

const base = (skill: Skill): Player => ({
  id: 'x',
  name: 'X',
  skill,
  active: true,
});

describe('defaultOverall', () => {
  it('mapeia 0 -> 50, 5 -> 90, 4.5 -> 86', () => {
    expect(defaultOverall(0)).toBe(50);
    expect(defaultOverall(5)).toBe(90);
    expect(defaultOverall(4.5)).toBe(86);
  });

  it('é estritamente crescente nos 11 valores de skill', () => {
    const asc = [...SKILL_VALUES].sort((a, b) => a - b);
    expect(asc).toHaveLength(11);
    asc.forEach((skill, i) => {
      if (i === 0) return;
      expect(defaultOverall(skill)).toBe(defaultOverall(asc[i - 1]!) + 4);
    });
  });
});

describe('ratingOf', () => {
  it('média de seis 70 é 70', () => {
    expect(
      ratingOf({
        pace: 70,
        shot: 70,
        pass: 70,
        dribble: 70,
        defense: 70,
        physical: 70,
      }),
    ).toBe(70);
  });

  it('arredonda: {99,99,99,98,99,99} é 99', () => {
    expect(
      ratingOf({
        pace: 99,
        shot: 99,
        pass: 99,
        dribble: 98,
        defense: 99,
        physical: 99,
      }),
    ).toBe(99);
  });
});

describe('tierOf', () => {
  it('corta em 68/69, 75/76, 79/80, 81/82 e 85/86', () => {
    const cuts: Array<[number, Tier]> = [
      [68, 'bronze-inferior'],
      [69, 'bronze-superior'],
      [75, 'bronze-superior'],
      [76, 'prata-inferior'],
      [79, 'prata-inferior'],
      [80, 'prata-superior'],
      [81, 'prata-superior'],
      [82, 'ouro-inferior'],
      [85, 'ouro-inferior'],
      [86, 'ouro-superior'],
    ];
    for (const [overall, tier] of cuts) {
      expect(tierOf(overall), `overall ${overall}`).toBe(tier);
    }
  });
});

describe('tierOfSkill', () => {
  it('cada skill cai na moldura do seu overall padrão (50 + 8·skill)', () => {
    const expected: Array<[Skill, Tier]> = [
      [0, 'bronze-inferior'],
      [0.5, 'bronze-inferior'],
      [1, 'bronze-inferior'],
      [1.5, 'bronze-inferior'],
      [2, 'bronze-inferior'],
      [2.5, 'bronze-superior'],
      [3, 'bronze-superior'],
      [3.5, 'prata-inferior'],
      [4, 'ouro-inferior'],
      [4.5, 'ouro-superior'],
      [5, 'ouro-superior'],
    ];
    for (const [skill, tier] of expected) {
      expect(tierOfSkill(skill), `skill ${skill}`).toBe(tier);
    }
  });
});

describe('statsOf / overallOf', () => {
  it('sem stats: seis iguais ao defaultOverall', () => {
    const s = statsOf(base(3));
    expect(Object.values(s)).toEqual([74, 74, 74, 74, 74, 74]);
    expect(overallOf(base(3))).toBe(74);
  });

  it('com stats: usa a média', () => {
    const p: Player = {
      ...base(3),
      stats: {
        pace: 80,
        shot: 84,
        pass: 85,
        dribble: 83,
        defense: 78,
        physical: 82,
      },
    };
    expect(statsOf(p)).toBe(p.stats);
    expect(overallOf(p)).toBe(82);
  });
});

describe('coerência do elenco', () => {
  const order: Tier[] = [...TIERS_DESC].reverse();
  it('tier da carta fica a no máximo 2 molduras do tier do skill', () => {
    for (const p of ROSTER) {
      const d = Math.abs(
        order.indexOf(tierOf(overallOf(p))) -
          order.indexOf(tierOf(defaultOverall(p.skill))),
      );
      expect(
        d,
        `${p.name}: overall ${overallOf(p)} vs skill ${p.skill}`,
      ).toBeLessThanOrEqual(2);
    }
  });
});

describe('teamOverall', () => {
  const base = { active: true } as const;

  it('é a média arredondada dos overalls do time', () => {
    const team = [
      { ...base, id: 'a', name: 'A', skill: 5 as const }, // 90
      { ...base, id: 'b', name: 'B', skill: 2.5 as const }, // 70
      { ...base, id: 'c', name: 'C', skill: 3 as const }, // 74
    ];
    expect(teamOverall(team)).toBe(78);
  });

  it('time vazio vale 0', () => {
    expect(teamOverall([])).toBe(0);
  });
});

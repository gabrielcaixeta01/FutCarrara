import { describe, it, expect } from 'vitest';
import {
  drawTeams,
  formatLabel,
  rerollStarters,
  validFormats,
} from '../balance';
import type { Player, Skill } from '@/types';

const mk = (skills: number[]): Player[] =>
  skills.map((s, i) => ({
    id: `p${i}`,
    name: `P${i}`,
    skill: s as Skill,
    active: true,
  }));

describe('drawTeams', () => {
  it('lança erro se a conta não fecha', () => {
    expect(() => drawTeams(mk([1, 2, 3]), [6, 6])).toThrow();
  });

  it('distribui todos os jogadores sem repetir nem perder', () => {
    const { teams } = drawTeams(mk([5, 5, 4, 4, 3, 3, 2, 2, 1, 1, 0, 0]), [6, 6], 42);
    const ids = teams.flatMap((t) => t.players.map((p) => p.id));
    expect(ids).toHaveLength(12);
    expect(new Set(ids).size).toBe(12);
  });

  it('acha o balanceamento perfeito quando ele existe', () => {
    const { spread } = drawTeams(mk([5, 5, 4, 4, 3, 3, 2, 2, 1, 1, 0, 0]), [6, 6], 42);
    expect(spread).toBe(0);
  });

  it('mantém spread baixo em 4 times de 5', () => {
    const pool = mk([5, 5, 5, 4, 4, 4, 3, 3, 3, 3, 2, 2, 2, 2, 1, 1, 1, 0, 0, 0]);
    expect(drawTeams(pool, [5, 5, 5, 5], 7).spread).toBeLessThanOrEqual(1);
  });

  it('é determinístico para a mesma seed', () => {
    const pool = mk([5, 4, 4, 3, 3, 3, 2, 2, 2, 1, 1, 0]);
    const a = drawTeams(pool, [6, 6], 99);
    const b = drawTeams(pool, [6, 6], 99);
    expect(a.teams.map((t) => t.total)).toEqual(b.teams.map((t) => t.total));
  });

  it('seeds diferentes geram composições diferentes', () => {
    const pool = mk([5, 4, 4, 3, 3, 3, 2, 2, 2, 1, 1, 0]);
    const ids = (seed: number) =>
      drawTeams(pool, [6, 6], seed).teams[0]!.players.map((p) => p.id).sort();
    expect(ids(1)).not.toEqual(ids(2));
  });

  it('lida com todos os jogadores no mesmo nível', () => {
    expect(drawTeams(mk(Array(12).fill(3)), [6, 6], 5).spread).toBe(0);
  });

  it('funciona com 7 por time', () => {
    const pool = mk([5, 5, 4, 4, 4, 3, 3, 3, 2, 2, 2, 1, 1, 0]);
    const { teams } = drawTeams(pool, [7, 7], 3);
    expect(teams).toHaveLength(2);
    expect(teams[0]!.players).toHaveLength(7);
  });
});

/**
 * Soma igual não basta: "seis medianos" e "dois monstros + duas pernas de pau"
 * empatam na soma e são times completamente diferentes na quadra. O custo
 * desempata pelo FORMATO — o melhor de cada time contra o melhor dos outros, o
 * segundo contra o segundo, e assim por diante.
 *
 * Os limites abaixo são calibrados contra a implementação anterior (que
 * desempatava pelo desvio-padrão interno) no mesmo pool e nas mesmas seeds:
 * ela chegava a 8.5 de diferença de formato e 3.0 na dupla top. São testes de
 * regressão de verdade — afrouxar o desempate faz os dois falharem.
 */
describe('formato dos times (não concentra os craques)', () => {
  // Distribuição parecida com a do elenco real.
  const REALISTA = [
    5, 5, 4.5, 4.5, 4.5, 4, 4, 4, 3.5, 3.5,
    3.5, 3, 3, 3, 2.5, 2.5, 2, 1.5, 1, 1,
  ];
  const SEEDS = 100;

  /** Perfis lado a lado: soma das diferenças posição a posição. 0 = idênticos. */
  const shapeSpread = (teams: { players: Player[] }[]): number => {
    const profiles = teams.map((t) =>
      t.players.map((p) => p.skill).sort((a, b) => b - a),
    );
    let acc = 0;
    for (let rank = 0; rank < profiles[0]!.length; rank++) {
      const col = profiles.map((p) => p[rank]!);
      acc += Math.max(...col) - Math.min(...col);
    }
    return acc;
  };

  /** Diferença entre a soma dos 2 melhores do time mais forte e do mais fraco. */
  const topPairSpread = (teams: { players: Player[] }[]): number => {
    const tops = teams.map((t) => {
      const [a, b] = t.players.map((p) => p.skill).sort((x, y) => y - x);
      return a! + b!;
    });
    return Math.max(...tops) - Math.min(...tops);
  };

  it.each([
    [4, 5],
    [3, 6],
    [2, 6],
  ])('mantém os perfis parecidos em %ix%i', (numTeams, perTeam) => {
    const pool = mk(REALISTA.slice(0, numTeams * perTeam));
    let worst = 0;
    for (let seed = 0; seed < SEEDS; seed++) {
      const sizes = Array<number>(numTeams).fill(perTeam);
      const { teams } = drawTeams(pool, sizes, seed);
      worst = Math.max(worst, shapeSpread(teams));
    }
    // Implementação anterior: 8.5 em 4×5.
    expect(worst).toBeLessThanOrEqual(5);
  });

  it('não deixa a dupla de craques cair toda no mesmo time', () => {
    const pool = mk(REALISTA);
    let worst = 0;
    for (let seed = 0; seed < SEEDS; seed++) {
      const { teams } = drawTeams(pool, [5, 5, 5, 5], seed);
      worst = Math.max(worst, topPairSpread(teams));
    }
    // Implementação anterior: 3.0.
    expect(worst).toBeLessThanOrEqual(1.5);
  });

  it('e nada disso custa spread: continua fechando fino', () => {
    const pool = mk(REALISTA);
    let worst = 0;
    for (let seed = 0; seed < SEEDS; seed++) {
      worst = Math.max(worst, drawTeams(pool, [5, 5, 5, 5], seed).spread);
    }
    expect(worst).toBeLessThanOrEqual(0.5);
  });
});

describe('rerollStarters', () => {
  // 18 confirmados → 3×6, então há starters.
  const pool3 = mk([5, 5, 5, 4, 4, 4, 3, 3, 3, 3, 2, 2, 2, 2, 1, 1, 1, 0]);

  it('não altera a composição dos times', () => {
    const r = drawTeams(pool3, [6, 6, 6], 10);
    const before = r.teams.map((t) => t.players.map((p) => p.id));
    const after = rerollStarters(r, 123);
    expect(after.teams.map((t) => t.players.map((p) => p.id))).toEqual(before);
    expect(after.teams.map((t) => t.total)).toEqual(r.teams.map((t) => t.total));
  });

  it('mesma starterSeed dá os mesmos starters', () => {
    const r = drawTeams(pool3, [6, 6, 6], 10);
    expect(rerollStarters(r, 77).starters).toEqual(rerollStarters(r, 77).starters);
  });

  it('starterSeeds diferentes eventualmente dão starters diferentes', () => {
    const r = drawTeams(pool3, [6, 6, 6], 10);
    const base = rerollStarters(r, 0).starters!;
    let differ = false;
    for (let s = 1; s < 50; s++) {
      const cur = rerollStarters(r, s).starters!;
      if (cur[0] !== base[0] || cur[1] !== base[1]) {
        differ = true;
        break;
      }
    }
    expect(differ).toBe(true);
  });

  it('com 2 times é no-op e starters fica undefined', () => {
    const r = drawTeams(mk([5, 4, 4, 3, 3, 3, 2, 2, 2, 1, 1, 0]), [6, 6], 10);
    expect(r.starters).toBeUndefined();
    const after = rerollStarters(r, 999);
    expect(after).toBe(r);
    expect(after.starters).toBeUndefined();
  });

  it('(seed, starterSeed) reproduz integralmente um DrawResult', () => {
    const a = drawTeams(pool3, [6, 6, 6], 42, 7);
    const b = drawTeams(pool3, [6, 6, 6], 42, 7);
    expect(a).toEqual(b);
    expect(a.starterSeed).toBe(7);
  });

  it('rerolla o próximo junto com os starters', () => {
    const r = drawTeams(pool3, [6, 6, 6], 10);
    const after = rerollStarters(r, 77);
    expect(after.next).toBeTypeOf('number');
    expect(after.next).toBe(rerollStarters(r, 77).next);
    expect(after.starters).not.toContain(after.next);
  });
});

describe('next (próximo time a entrar)', () => {
  const pool4 = mk([5, 5, 4, 4, 4, 3, 3, 3, 3, 2, 2, 2, 2, 1, 1, 1, 1, 0, 0, 0]);
  const pool3 = mk([5, 5, 5, 4, 4, 4, 3, 3, 3, 3, 2, 2, 2, 2, 1, 1, 1, 0]);

  it('com 4 times, é um time válido que não está começando', () => {
    for (let seed = 0; seed < 30; seed++) {
      const r = drawTeams(pool4, [5, 5, 5, 5], seed);
      expect(r.next).toBeGreaterThanOrEqual(0);
      expect(r.next).toBeLessThan(4);
      expect(r.starters).not.toContain(r.next);
    }
  });

  it('com 3 times, é o único time que sobra', () => {
    const r = drawTeams(pool3, [6, 6, 6], 10);
    const [a, b] = r.starters!;
    expect(r.next).toBe([0, 1, 2].find((i) => i !== a && i !== b));
  });

  it('com 2 times não existe', () => {
    const r = drawTeams(mk([5, 4, 4, 3, 3, 3, 2, 2, 2, 1, 1, 0]), [6, 6], 10);
    expect(r.next).toBeUndefined();
    expect(rerollStarters(r, 999).next).toBeUndefined();
  });

  it('starterSeeds diferentes eventualmente dão próximos diferentes', () => {
    const r = drawTeams(pool4, [5, 5, 5, 5], 10);
    const base = rerollStarters(r, 0).next;
    let differ = false;
    for (let s = 1; s < 50; s++) {
      if (rerollStarters(r, s).next !== base) {
        differ = true;
        break;
      }
    }
    expect(differ).toBe(true);
  });
});

describe('validFormats', () => {
  it('prefere o arranjo mais parelho e, no empate, mais times', () => {
    const f = validFormats(20);
    expect(f[0]).toEqual({ numTeams: 4, sizes: [5, 5, 5, 5] });
    expect(f).toContainEqual({ numTeams: 3, sizes: [7, 7, 6] });
  });

  it('divide 17 em 3 times de 6-6-5', () => {
    expect(validFormats(17)).toEqual([{ numTeams: 3, sizes: [6, 6, 5] }]);
  });

  it('aceita 2 times desiguais', () => {
    expect(validFormats(11)).toEqual([{ numTeams: 2, sizes: [6, 5] }]);
    expect(validFormats(13)).toEqual([{ numTeams: 2, sizes: [7, 6] }]);
  });

  it('todo arranjo usa todo mundo, sem sobra', () => {
    for (let n = 1; n <= 40; n++) {
      for (const f of validFormats(n)) {
        expect(f.sizes.reduce((a, b) => a + b, 0)).toBe(n);
        expect(f.sizes).toHaveLength(f.numTeams);
      }
    }
  });

  it('nenhum time fora da régua de 5 a 7', () => {
    for (let n = 1; n <= 40; n++) {
      for (const f of validFormats(n)) {
        for (const size of f.sizes) {
          expect(size).toBeGreaterThanOrEqual(5);
          expect(size).toBeLessThanOrEqual(7);
        }
      }
    }
  });

  it('times nunca diferem em mais de um jogador', () => {
    for (let n = 1; n <= 40; n++) {
      for (const f of validFormats(n)) {
        expect(Math.max(...f.sizes) - Math.min(...f.sizes)).toBeLessThanOrEqual(1);
      }
    }
  });

  it('não sugere formato que não cabe', () => {
    expect(validFormats(9)).toEqual([]);
    expect(validFormats(4)).toEqual([]);
  });
});

describe('formatLabel', () => {
  it('usa NxM quando todos os times são iguais', () => {
    expect(formatLabel({ numTeams: 4, sizes: [5, 5, 5, 5] })).toBe('4×5');
  });

  it('lista os tamanhos quando são desiguais', () => {
    expect(formatLabel({ numTeams: 3, sizes: [6, 6, 5] })).toBe('6-6-5');
  });
});

describe('drawTeams com times desiguais', () => {
  // Distribuição parecida com a do elenco real, cortada em 17 (o caso 6-6-5).
  const pool17 = mk([
    5, 5, 4.5, 4.5, 4.5, 4, 4, 4, 3.5, 3.5, 3.5, 3, 3, 3, 2.5, 2.5, 2,
  ]);
  const SEEDS = 100;

  it('respeita os tamanhos pedidos', () => {
    const { teams } = drawTeams(pool17, [6, 6, 5], 42);
    expect(teams.map((t) => t.players.length)).toEqual([6, 6, 5]);
  });

  it('usa todo mundo, sem repetir ninguém', () => {
    const { teams } = drawTeams(pool17, [6, 6, 5], 42);
    const ids = teams.flatMap((t) => t.players.map((p) => p.id));
    expect(ids).toHaveLength(17);
    expect(new Set(ids).size).toBe(17);
  });

  it('equilibra pela média, não pela soma', () => {
    let worst = 0;
    for (let seed = 0; seed < SEEDS; seed++) {
      worst = Math.max(worst, drawTeams(pool17, [6, 6, 5], seed).avgSpread);
    }
    // O time de 5 não pode virar o mais fraco só por ter um jogador a menos.
    expect(worst).toBeLessThanOrEqual(0.2);
  });

  it('avgSpread bate com as médias dos times', () => {
    const { teams, avgSpread } = drawTeams(pool17, [6, 6, 5], 7);
    const avgs = teams.map((t) => t.avg);
    expect(avgSpread).toBeCloseTo(Math.max(...avgs) - Math.min(...avgs), 2);
  });

  it('continua determinístico', () => {
    const a = drawTeams(pool17, [6, 6, 5], 99);
    const b = drawTeams(pool17, [6, 6, 5], 99);
    expect(a).toEqual(b);
  });

  it('sorteia starters normalmente com 3 times desiguais', () => {
    const r = drawTeams(pool17, [6, 6, 5], 10);
    expect(r.starters).toHaveLength(2);
    expect(r.next).toBeTypeOf('number');
  });

  it('lança quando a soma dos tamanhos não bate com o pool', () => {
    expect(() => drawTeams(pool17, [6, 6, 6])).toThrow();
  });

  it('lança em tamanhos inválidos', () => {
    expect(() => drawTeams(pool17, [17])).toThrow();
    expect(() => drawTeams(pool17, [6, 6, 5.5])).toThrow();
  });
});

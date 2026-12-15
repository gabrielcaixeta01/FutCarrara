import { describe, expect, it } from 'vitest';
import { sortAlbum } from '@/lib/album';
import { overallOf } from '@/lib/cards';
import { ROSTER } from '@/lib/roster';
import type { Player } from '@/types';

const p = (name: string, skill: Player['skill'], active = true): Player => ({
  id: name,
  name,
  skill,
  active,
});

describe('sortAlbum', () => {
  it('ativos primeiro, overall decrescente, aposentados no fim', () => {
    const out = sortAlbum([
      p('Velho', 5, false),
      p('Fraco', 1),
      p('Craque', 5),
    ]);
    expect(out.map((x) => x.name)).toEqual(['Craque', 'Fraco', 'Velho']);
  });

  it('desempata por nome e não muta a entrada', () => {
    const input = [p('Bia', 3), p('Ana', 3)];
    expect(sortAlbum(input).map((x) => x.name)).toEqual(['Ana', 'Bia']);
    expect(input[0]?.name).toBe('Bia');
  });

  it('mantém todo o elenco, ativos em ordem não crescente', () => {
    const out = sortAlbum(ROSTER);
    expect(out).toHaveLength(ROSTER.length);
    const act = out.filter((x) => x.active).map(overallOf);
    expect(act).toEqual([...act].sort((a, b) => b - a));
    const firstRetired = out.findIndex((x) => !x.active);
    expect(firstRetired).toBeGreaterThan(-1);
    expect(out.slice(firstRetired).every((x) => !x.active)).toBe(true);
  });
});

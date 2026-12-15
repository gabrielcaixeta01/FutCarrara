import { describe, expect, it } from 'vitest';
import { sortAlbum } from '@/lib/album';
import { overallOf } from '@/lib/cards';
import { ROSTER } from '@/lib/roster';
import type { Player } from '@/types';

const p = (name: string, skill: Player['skill']): Player => ({
  id: name,
  name,
  skill,
});

describe('sortAlbum', () => {
  it('overall decrescente', () => {
    const out = sortAlbum([p('Fraco', 1), p('Craque', 5), p('Medio', 3)]);
    expect(out.map((x) => x.name)).toEqual(['Craque', 'Medio', 'Fraco']);
  });

  it('desempata por nome e não muta a entrada', () => {
    const input = [p('Bia', 3), p('Ana', 3)];
    expect(sortAlbum(input).map((x) => x.name)).toEqual(['Ana', 'Bia']);
    expect(input[0]?.name).toBe('Bia');
  });

  it('mantém todo o elenco em ordem não crescente', () => {
    const out = sortAlbum(ROSTER);
    expect(out).toHaveLength(ROSTER.length);
    const act = out.map(overallOf);
    expect(act).toEqual([...act].sort((a, b) => b - a));
  });
});

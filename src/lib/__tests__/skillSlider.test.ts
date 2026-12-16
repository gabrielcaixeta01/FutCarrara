import { describe, expect, it } from 'vitest';
import {
  flatStats,
  MAX_OVERALL,
  MIN_OVERALL,
  skillForOverall,
} from '../skillSlider';
import { ratingOf } from '../cards';

describe('skillForOverall', () => {
  it('segue a faixa de overall que o elenco usa em cada skill', () => {
    const faixas = [
      [66, 67, 0.5],
      [68, 68, 1],
      [69, 73, 1.5],
      [74, 76, 2],
      [77, 78, 2.5],
      [79, 80, 3],
      [81, 82, 3.5],
      [83, 85, 4],
      [86, 87, 4.5],
      [88, 91, 5],
    ] as const;
    for (const [de, ate, skill] of faixas)
      for (let o = de; o <= ate; o++)
        expect(skillForOverall(o), `overall ${o}`).toBe(skill);
  });

  it('cobre a régua do seletor, de 66 a 91', () => {
    expect([MIN_OVERALL, MAX_OVERALL]).toEqual([66, 91]);
  });
});

describe('flatStats', () => {
  it('faz a carta mostrar exatamente o overall escolhido', () => {
    for (let o = MIN_OVERALL; o <= MAX_OVERALL; o++)
      expect(ratingOf(flatStats(o))).toBe(o);
  });
});

import { describe, expect, it } from 'vitest';
import { indexToSkill, skillToIndex } from '../skillSlider';
import { SKILL_VALUES } from '@/types';

describe('skillSlider', () => {
  it('mapeia as 11 posições para os 11 skills, ascendente', () => {
    expect(indexToSkill(0)).toBe(0);
    expect(indexToSkill(5)).toBe(2.5);
    expect(indexToSkill(10)).toBe(5);
  });

  it('é bijeção com SKILL_VALUES', () => {
    for (const s of SKILL_VALUES) expect(indexToSkill(skillToIndex(s))).toBe(s);
  });

  it('limita índices fora da faixa', () => {
    expect(indexToSkill(-3)).toBe(0);
    expect(indexToSkill(99)).toBe(5);
  });
});

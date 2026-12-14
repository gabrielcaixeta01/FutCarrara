import type { Skill } from '@/types';

/** Posição 0–10 do slider ↔ skill 0–5 em passos de 0.5. */
export function skillToIndex(skill: Skill): number {
  return Math.round(skill * 2);
}

export function indexToSkill(index: number): Skill {
  const i = Math.min(10, Math.max(0, Math.round(index)));
  return (i / 2) as Skill;
}

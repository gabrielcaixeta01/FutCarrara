import type { DrawResult } from '@/types';
import { teamClubs } from './teams';

/**
 * Formata o resultado como texto pronto pra colar no grupo.
 *
 * ⚽ FUTEBOL CARRARA
 *
 * FLAMENGO
 * Fulano, Ciclano, ...
 *
 * SANTOS
 * ...
 *
 * NÃO inclui skill, soma nem média. Isso é informação interna do admin.
 */
export function formatForWhatsApp(result: DrawResult, groupName: string): string {
  const lines: string[] = [`⚽ ${groupName.toUpperCase()}`];

  const clubs = teamClubs(result.seed, result.teams.length);

  result.teams.forEach((team, i) => {
    const s = clubs[i]!;
    const names = team.players
      .map((p) => (p.guest ? `${p.name} (visitante)` : p.name))
      .join(', ');
    lines.push('', s.name.toUpperCase(), names);
  });

  return lines.join('\n');
}

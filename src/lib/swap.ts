import type { DrawResult, Team } from '@/types';

function rebuild(team: Team, players: Team['players']): Team {
  const total = players.reduce((s, p) => s + p.skill, 0);
  return {
    ...team,
    players,
    total,
    avg: Math.round((total / players.length) * 100) / 100,
  };
}

/**
 * Troca dois jogadores de time, mantendo a posição de cada um na lista.
 * Pura: devolve um resultado novo com totais, médias e spreads recalculados.
 * Se os ids não existem ou estão no mesmo time, devolve o resultado como veio.
 */
export function swapPlayers(
  result: DrawResult,
  idA: string,
  idB: string,
): DrawResult {
  const find = (id: string) => {
    for (let t = 0; t < result.teams.length; t++) {
      const i = result.teams[t]!.players.findIndex((p) => p.id === id);
      if (i >= 0) return { t, i };
    }
    return null;
  };
  const a = find(idA);
  const b = find(idB);
  if (!a || !b || a.t === b.t) return result;

  const playerA = result.teams[a.t]!.players[a.i]!;
  const playerB = result.teams[b.t]!.players[b.i]!;

  const teams = result.teams.map((team, t) => {
    if (t !== a.t && t !== b.t) return team;
    const players = team.players.slice();
    if (t === a.t) players[a.i] = playerB;
    else players[b.i] = playerA;
    return rebuild(team, players);
  });

  const totals = teams.map((t) => t.total);
  const avgs = teams.map((t) => t.total / t.players.length);
  return {
    ...result,
    teams,
    spread: Math.max(...totals) - Math.min(...totals),
    avgSpread: Math.round((Math.max(...avgs) - Math.min(...avgs)) * 100) / 100,
  };
}

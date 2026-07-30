/**
 * Algoritmo de sorteio e balanceamento de times.
 *
 * REGRA: este arquivo não importa nada além de tipos. Funções puras,
 * determinísticas dada a seed. Ver CLAUDE.md → "Regras invioláveis".
 */
import type { Player, Team, DrawResult, Format } from '@/types';

// Fonte única dos formatos. Inline porque este arquivo não importa valor de
// lugar nenhum (ver CLAUDE.md → "balance.ts não importa nada"): a UI deriva a
// lista chamando validFormats(), em vez de manter a própria cópia.
const PER_TEAM: readonly number[] = [5, 6, 7];
const NUM_TEAMS: readonly number[] = [2, 3, 4];

// Orçamento da busca. Medido no elenco real: passar de 4 reinícios ou de 1000
// iterações não muda mais nada em nenhum formato. ~3ms por sorteio num laptop;
// mesmo uma ordem de grandeza mais lento no celular, é um clique só.
const RESTARTS = 4;
const ITERATIONS = 1000;

/** PRNG determinístico. Mesma seed → mesma sequência. */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return function () {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Fisher-Yates com RNG injetado. Não muta o array de entrada. */
export function shuffle<T>(arr: readonly T[], rng: () => number): T[] {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = a[i]!;
    a[i] = a[j]!;
    a[j] = tmp;
  }
  return a;
}

function sum(players: readonly Player[]): number {
  let s = 0;
  for (const p of players) s += p.skill;
  return s;
}

function spreadOf(groups: readonly Player[][]): number {
  let min = Infinity;
  let max = -Infinity;
  for (const g of groups) {
    const t = sum(g);
    if (t < min) min = t;
    if (t > max) max = t;
  }
  return max - min;
}

/**
 * Quanto os times diferem em FORMATO: compara o melhor de cada time com o
 * melhor dos outros, o segundo com o segundo, e assim por diante. Zero = todos
 * os times têm exatamente o mesmo perfil de habilidade.
 *
 * É isto que impede "seis medianos" de empatar com "dois monstros + duas
 * pernas de pau": as duas divisões têm a mesma soma, mas formatos opostos — e
 * na quadra a segunda não é equilibrada, porque os monstros tocam mais na bola.
 */
function shapeSpread(groups: readonly Player[][]): number {
  const profiles = groups.map((g) =>
    g.map((p) => p.skill).sort((a, b) => b - a),
  );
  let acc = 0;
  for (let rank = 0; rank < profiles[0]!.length; rank++) {
    let min = Infinity;
    let max = -Infinity;
    for (const prof of profiles) {
      const v = prof[rank]!;
      if (v < min) min = v;
      if (v > max) max = v;
    }
    acc += max - min;
  }
  return acc;
}

/**
 * Custo: a soma manda, o formato desempata.
 *
 * O spread anda de 0.5 em 0.5, então cada passo vale 50 aqui. `shapeSpread` é
 * no máximo `perTeam * 5` (35 no maior formato), sempre abaixo de 50: nunca
 * compensa piorar a soma pra melhorar o formato. A ordem é estrita.
 */
function cost(groups: readonly Player[][]): number {
  return spreadOf(groups) * 100 + shapeSpread(groups);
}

/** Distribui em serpentina (1-2-3-3-2-1). Já chega perto do ótimo. */
function snakeDraft(ordered: readonly Player[], numTeams: number): Player[][] {
  const groups: Player[][] = Array.from({ length: numTeams }, () => []);
  for (let i = 0; i < ordered.length; i++) {
    const round = Math.floor(i / numTeams);
    const pos = i % numTeams;
    const team = round % 2 === 0 ? pos : numTeams - 1 - pos;
    groups[team]!.push(ordered[i]!);
  }
  return groups;
}

/**
 * Busca local: troca dois jogadores entre times e mantém a troca quando o custo
 * NÃO PIORA. Muta `groups` e devolve o custo final.
 *
 * Aceitar o empate é o que faz a diferença: o custo é cheio de platôs (muitas
 * divisões têm exatamente a mesma soma) e um subir-morro estrito fica preso no
 * primeiro deles. Medido no elenco real, em 4×5: com desempate estrito o pior
 * spread era 2.0; aceitar empate levou a 1.0; os reinícios fecharam em 0.5.
 */
function improve(
  groups: Player[][],
  numTeams: number,
  perTeam: number,
  rng: () => number,
): number {
  let current = cost(groups);
  for (let k = 0; k < ITERATIONS; k++) {
    const ta = Math.floor(rng() * numTeams);
    let tb = Math.floor(rng() * numTeams);
    if (ta === tb) tb = (tb + 1) % numTeams;

    const i = Math.floor(rng() * perTeam);
    const j = Math.floor(rng() * perTeam);

    const ga = groups[ta]!;
    const gb = groups[tb]!;
    const tmp = ga[i]!;
    ga[i] = gb[j]!;
    gb[j] = tmp;

    const next = cost(groups);
    if (next <= current) {
      current = next;
    } else {
      // reverte
      const back = ga[i]!;
      ga[i] = gb[j]!;
      gb[j] = back;
    }
  }
  return current;
}

/**
 * Sorteia times equilibrados.
 * Lança se `pool.length !== numTeams * perTeam`.
 *
 * Repete 4 vezes, ficando com a melhor tentativa:
 * 1. snake draft sobre o pool embaralhado
 * 2. busca local (1000 trocas), mantendo o que não piora
 * 3. custo = spread * 100 + diferença de formato entre os times
 */
export function drawTeams(
  pool: readonly Player[],
  numTeams: number,
  perTeam: number,
  seed?: number,
  starterSeed?: number,
): DrawResult {
  if (pool.length !== numTeams * perTeam) {
    throw new Error(
      `Conta não fecha: ${pool.length} jogadores para ${numTeams}×${perTeam}.`,
    );
  }

  const s = seed ?? 0;
  const rng = mulberry32(s);

  // Vários pontos de partida: cada embaralhamento gera uma serpentina diferente
  // e a busca local pára num mínimo diferente. Fica o melhor. Continua
  // determinístico — todos os reinícios saem do mesmo rng, na mesma ordem.
  let groups: Player[][] = [];
  let best = Infinity;
  for (let r = 0; r < RESTARTS; r++) {
    // Embaralha primeiro (desempate aleatório), depois ordena por skill desc.
    // Sort estável → mantém a ordem embaralhada entre skills iguais.
    const ordered = shuffle(pool, rng).sort((a, b) => b.skill - a.skill);
    const candidate = snakeDraft(ordered, numTeams);
    const c = improve(candidate, numTeams, perTeam, rng);
    if (c < best) {
      best = c;
      groups = candidate;
    }
  }

  // Monta os Team, embaralhando a ordem interna pra não vazar o ranking.
  const teams: Team[] = groups.map((g) => {
    const players = shuffle(g, rng);
    const total = sum(players);
    return {
      players,
      total,
      avg: Math.round((total / players.length) * 100) / 100,
    };
  });

  const result: DrawResult = {
    teams,
    seed: s,
    spread: spreadOf(groups),
  };

  if (numTeams >= 3) {
    // Deriva da seed dos times (mas não a seed crua) quando não vem de fora.
    const ss = starterSeed ?? ((s ^ 0x9e3779b9) >>> 0);
    const rotation = pickRotation(numTeams, ss);
    result.starters = [rotation[0]!, rotation[1]!];
    result.next = rotation[2]!;
    result.starterSeed = ss;
  }

  return result;
}

/**
 * Re-sorteia apenas os starters, mantendo os times intactos.
 * Pura: retorna um novo objeto. Com menos de 3 times é no-op
 * (retorna o próprio result, sem starters).
 */
export function rerollStarters(
  result: DrawResult,
  starterSeed: number,
): DrawResult {
  if (result.teams.length < 3) return result;
  const rotation = pickRotation(result.teams.length, starterSeed);
  return {
    ...result,
    starters: [rotation[0]!, rotation[1]!],
    next: rotation[2]!,
    starterSeed,
  };
}

/**
 * Ordem de entrada dos times, sorteada. Os 2 primeiros começam, o 3º é o
 * próximo a entrar. Só faz sentido com numTeams >= 3.
 */
export function pickRotation(numTeams: number, seed: number): number[] {
  const rng = mulberry32(seed);
  return shuffle(
    Array.from({ length: numTeams }, (_, i) => i),
    rng,
  );
}

/**
 * Arranjos possíveis para N confirmados.
 * Ordenado por menor sobra, depois por mais times.
 * Ex.: validFormats(20) → [{4,5,0}, {3,6,2}, {2,7,6}, ...]
 */
export function validFormats(n: number): Format[] {
  const out: Format[] = [];
  for (const numTeams of NUM_TEAMS) {
    for (const perTeam of PER_TEAM) {
      const need = numTeams * perTeam;
      if (need <= n) {
        out.push({ numTeams, perTeam, leftover: n - need });
      }
    }
  }
  out.sort((a, b) => a.leftover - b.leftover || b.numTeams - a.numTeams);
  return out;
}

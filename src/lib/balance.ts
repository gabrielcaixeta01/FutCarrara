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
const MIN_PER_TEAM = 5;
const MAX_PER_TEAM = 7;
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
 * Spread das MÉDIAS. É o número honesto quando os times têm tamanhos
 * diferentes: num 6-6-5, o time de 5 sempre soma menos sem estar mais fraco.
 *
 * Com todos do mesmo tamanho é a soma dividida por uma constante — ou seja,
 * ordena os candidatos exatamente como `spreadOf` ordenava.
 */
function avgSpreadOf(groups: readonly Player[][]): number {
  let min = Infinity;
  let max = -Infinity;
  for (const g of groups) {
    const a = sum(g) / g.length;
    if (a < min) min = a;
    if (a > max) max = a;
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
  // Só até o tamanho do menor time: num 6-6-5 o 6º melhor não tem com quem ser
  // comparado, e cobrá-lo do time menor seria puni-lo por ter um jogador a menos.
  const ranks = Math.min(...profiles.map((p) => p.length));
  let acc = 0;
  for (let rank = 0; rank < ranks; rank++) {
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
 * Custo: a média manda, o formato desempata.
 *
 * O peso 10000 mantém a ordem estrita. Com tamanhos diferentes o menor passo de
 * média possível é 1/(2 * maior time) ≈ 0.071 → 71 aqui, ainda acima do teto de
 * `shapeSpread` (menor time × 5 = 35): nunca compensa piorar a média pra
 * melhorar o formato.
 */
function cost(groups: readonly Player[][]): number {
  return avgSpreadOf(groups) * 10000 + shapeSpread(groups);
}

/**
 * Distribui em serpentina (1-2-3-3-2-1). Já chega perto do ótimo.
 *
 * Respeita `sizes`: time que encheu é pulado, então um 6-6-5 termina com o
 * time menor sem o último (e mais fraco) da fila — a busca local corrige daí.
 */
function snakeDraft(
  ordered: readonly Player[],
  sizes: readonly number[],
): Player[][] {
  const numTeams = sizes.length;
  const groups: Player[][] = Array.from({ length: numTeams }, () => []);
  let i = 0;
  for (let round = 0; i < ordered.length; round++) {
    for (let pos = 0; pos < numTeams && i < ordered.length; pos++) {
      const team = round % 2 === 0 ? pos : numTeams - 1 - pos;
      if (groups[team]!.length >= sizes[team]!) continue;
      groups[team]!.push(ordered[i]!);
      i++;
    }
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
function improve(groups: Player[][], rng: () => number): number {
  const numTeams = groups.length;
  let current = cost(groups);
  for (let k = 0; k < ITERATIONS; k++) {
    const ta = Math.floor(rng() * numTeams);
    let tb = Math.floor(rng() * numTeams);
    if (ta === tb) tb = (tb + 1) % numTeams;

    const ga = groups[ta]!;
    const gb = groups[tb]!;

    // Índice dentro de CADA time: com tamanhos diferentes eles não coincidem.
    // A troca é 1 por 1, então os tamanhos nunca mudam.
    const i = Math.floor(rng() * ga.length);
    const j = Math.floor(rng() * gb.length);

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
 * Sorteia times equilibrados nos tamanhos pedidos.
 *
 * `sizes` é um time por posição: `[5, 5, 5, 5]` são quatro times de cinco,
 * `[6, 6, 5]` são dois de seis e um de cinco. Lança se a soma não bater com o
 * pool ou se algum tamanho for inválido.
 *
 * Repete 4 vezes, ficando com a melhor tentativa:
 * 1. snake draft sobre o pool embaralhado, respeitando os tamanhos
 * 2. busca local (1000 trocas), mantendo o que não piora
 * 3. custo = spread das médias * 10000 + diferença de formato entre os times
 */
export function drawTeams(
  pool: readonly Player[],
  sizes: readonly number[],
  seed?: number,
  starterSeed?: number,
): DrawResult {
  const numTeams = sizes.length;
  if (numTeams < 2 || sizes.some((n) => !Number.isInteger(n) || n < 1)) {
    throw new Error(`Tamanhos inválidos: [${sizes.join(', ')}].`);
  }
  const need = sizes.reduce((a, b) => a + b, 0);
  if (pool.length !== need) {
    throw new Error(
      `Conta não fecha: ${pool.length} jogadores para [${sizes.join('-')}].`,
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
    const candidate = snakeDraft(ordered, sizes);
    const c = improve(candidate, rng);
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
    avgSpread: Math.round(avgSpreadOf(groups) * 100) / 100,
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
 *
 * Divide N o mais igual possível entre 2, 3 e 4 times e aceita o arranjo quando
 * TODO time cabe na régua de tamanho (5 a 7). Times podem ficar desiguais em um
 * jogador — 17 vira `6-6-5` — mas ninguém fica de fora: o app não modela sobra.
 *
 * Ordenado por mais times primeiro (20 → 4×5 antes de 3 times 7-7-6) e, dentro
 * disso, pelos arranjos mais parelhos.
 * Ex.: validFormats(17) → [{ numTeams: 3, sizes: [6, 6, 5] }]
 */
export function validFormats(n: number): Format[] {
  const out: Format[] = [];
  for (const numTeams of NUM_TEAMS) {
    const base = Math.floor(n / numTeams);
    const rest = n % numTeams;
    // `rest` times ganham um a mais. Diferença máxima entre times: 1 jogador.
    const sizes = Array.from({ length: numTeams }, (_, i) =>
      i < rest ? base + 1 : base,
    );
    if (sizes.every((size) => size >= MIN_PER_TEAM && size <= MAX_PER_TEAM)) {
      out.push({ numTeams, sizes });
    }
  }
  out.sort(
    (a, b) => spreadOfSizes(a.sizes) - spreadOfSizes(b.sizes) || b.numTeams - a.numTeams,
  );
  return out;
}

/** Diferença entre o maior e o menor time. 0 = todos iguais. */
function spreadOfSizes(sizes: readonly number[]): number {
  return Math.max(...sizes) - Math.min(...sizes);
}

/** Rótulo curto do formato: "4×5" quando todos iguais, "6-6-5" quando não. */
export function formatLabel(format: Format): string {
  const [first] = format.sizes;
  return format.sizes.every((size) => size === first)
    ? `${format.numTeams}×${first}`
    : format.sizes.join('-');
}

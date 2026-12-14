/**
 * Algoritmo de sorteio e balanceamento de times.
 *
 * REGRA: este arquivo não importa nada além de tipos. Funções puras,
 * determinísticas dada a seed. Ver CLAUDE.md → "Regras invioláveis".
 */
import type { Player, Team, DrawResult, DrawRules, Format } from '@/types';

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
  return snakeFill(
    Array.from({ length: sizes.length }, () => []),
    ordered,
    sizes,
  );
}

/**
 * A serpentina sobre times que já podem ter gente (os blocos das regras).
 * Muta e devolve `groups`. Exige que a vaga que sobra seja exatamente
 * `ordered.length`, senão não termina — quem chama garante.
 */
function snakeFill(
  groups: Player[][],
  ordered: readonly Player[],
  sizes: readonly number[],
): Player[][] {
  const numTeams = sizes.length;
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

// --- Regras (juntos / separados) ---------------------------------------------

/**
 * Penalidade por regra violada. Maior que qualquer custo de equilíbrio possível
 * (avgSpread ≤ 5 → 50000, mais o teto de `shapeSpread`): nenhuma melhora de
 * equilíbrio compensa quebrar uma regra.
 */
const VIOLATION = 1_000_000;

/** Teto de passos da busca com retrocesso. Regras normais usam poucas dezenas. */
const SOLVER_BUDGET = 200_000;

/**
 * As regras traduzidas pra blocos. Cada bloco é um grupo que vai inteiro para
 * o mesmo time (os pares `together` encadeados, por união-busca); quem não tem
 * `together` é um bloco de um só.
 */
interface RuleModel {
  /** Índice do bloco de cada jogador, por id. */
  blockOf: Map<string, number>;
  blocks: Player[][];
  /** Para cada bloco, os blocos que não podem dividir time com ele. */
  apart: number[][];
  /** Pares já filtrados (sem órfãos), pra contar violação. */
  together: Array<[string, string]>;
  apartPairs: Array<[string, string]>;
}

function namesOf(players: readonly Player[]): string {
  const names = players.map((p) => p.name);
  if (names.length <= 1) return names.join('');
  return `${names.slice(0, -1).join(', ')} e ${names[names.length - 1]!}`;
}

/** Monta os blocos. Devolve a mensagem de erro se as regras se contradizem. */
function buildRuleModel(
  pool: readonly Player[],
  rules: DrawRules,
): RuleModel | string {
  const index = new Map<string, number>();
  pool.forEach((p, i) => index.set(p.id, i));
  const known = (pair: readonly [string, string]) =>
    index.has(pair[0]) && index.has(pair[1]);
  const together = rules.together.filter(known);
  const apartPairs = rules.apart.filter(known);

  // União-busca sobre os índices do pool.
  const parent = pool.map((_, i) => i);
  const find = (i: number): number => {
    let r = i;
    while (parent[r] !== r) r = parent[r]!;
    while (parent[i] !== r) {
      const next = parent[i]!;
      parent[i] = r;
      i = next;
    }
    return r;
  };
  for (const [a, b] of together) {
    const ra = find(index.get(a)!);
    const rb = find(index.get(b)!);
    if (ra !== rb) parent[Math.max(ra, rb)] = Math.min(ra, rb);
  }

  // Blocos na ordem do pool: determinístico, independente da ordem das regras.
  const blockOfRoot = new Map<number, number>();
  const blocks: Player[][] = [];
  const blockOf = new Map<string, number>();
  pool.forEach((p, i) => {
    const root = find(i);
    let b = blockOfRoot.get(root);
    if (b === undefined) {
      b = blocks.length;
      blockOfRoot.set(root, b);
      blocks.push([]);
    }
    blocks[b]!.push(p);
    blockOf.set(p.id, b);
  });

  const apart: number[][] = blocks.map(() => []);
  for (const [a, b] of apartPairs) {
    const ba = blockOf.get(a)!;
    const bb = blockOf.get(b)!;
    if (ba === bb) {
      const pa = pool[index.get(a)!]!;
      const pb = pool[index.get(b)!]!;
      return `${namesOf([pa, pb])} não podem ficar juntos e separados ao mesmo tempo.`;
    }
    if (!apart[ba]!.includes(bb)) {
      apart[ba]!.push(bb);
      apart[bb]!.push(ba);
    }
  }

  return { blockOf, blocks, apart, together, apartPairs };
}

/**
 * Põe os blocos com restrição (mais de um jogador, ou com `apart`) em times,
 * por busca com retrocesso. Devolve o time de cada bloco (-1 = livre, entra
 * depois na serpentina), `null` se não existe arranjo, ou `'budget'` se a busca
 * estourou o teto.
 *
 * Com `rng`, a ordem de tentativa dos times varia (pontos de partida
 * diferentes a cada reinício); sem, é a ordem natural. Em qualquer caso tenta
 * primeiro o time mais fraco até ali, o que já deixa os blocos espalhados.
 */
function placeBlocks(
  m: RuleModel,
  sizes: readonly number[],
  rng: (() => number) | null,
): number[] | null | 'budget' {
  const numTeams = sizes.length;
  const constrained = m.blocks
    .map((_, b) => b)
    .filter((b) => m.blocks[b]!.length > 1 || m.apart[b]!.length > 0)
    .sort(
      (a, b) =>
        m.blocks[b]!.length - m.blocks[a]!.length ||
        m.apart[b]!.length - m.apart[a]!.length ||
        sum(m.blocks[b]!) - sum(m.blocks[a]!) ||
        a - b,
    );

  const teamOf = m.blocks.map(() => -1);
  const free = sizes.slice();
  const load = sizes.map(() => 0);
  let steps = 0;
  let exhausted = false;

  const go = (k: number): boolean => {
    if (k === constrained.length) return true;
    if (++steps > SOLVER_BUDGET) {
      exhausted = true;
      return false;
    }
    const b = constrained[k]!;
    const block = m.blocks[b]!;
    const base = Array.from({ length: numTeams }, (_, i) => i);
    const order = (rng ? shuffle(base, rng) : base).sort(
      (x, y) => load[x]! - load[y]!,
    );
    // Times vazios do mesmo tamanho são intercambiáveis: tenta um só.
    const triedEmpty = new Set<number>();
    for (const t of order) {
      if (free[t]! < block.length) continue;
      if (free[t] === sizes[t]) {
        if (triedEmpty.has(sizes[t]!)) continue;
        triedEmpty.add(sizes[t]!);
      }
      if (m.apart[b]!.some((nb) => teamOf[nb] === t)) continue;
      teamOf[b] = t;
      free[t]! -= block.length;
      load[t]! += sum(block);
      if (go(k + 1)) return true;
      teamOf[b] = -1;
      free[t]! += block.length;
      load[t]! -= sum(block);
      if (exhausted) return false;
    }
    return false;
  };

  if (go(0)) return teamOf;
  return exhausted ? 'budget' : null;
}

/** Modelo pronto + um arranjo válido, ou a mensagem do porquê não dá. */
function checkRules(
  pool: readonly Player[],
  sizes: readonly number[],
  rules: DrawRules,
): { model: RuleModel; placement: number[] } | string {
  const model = buildRuleModel(pool, rules);
  if (typeof model === 'string') return model;

  const biggest = Math.max(...sizes);
  for (const block of model.blocks) {
    if (block.length > biggest) {
      return `${namesOf(block)} não cabem no mesmo time (máximo ${biggest} por time).`;
    }
  }

  const placement = placeBlocks(model, sizes, null);
  if (placement === 'budget') {
    return 'Regras demais pra conferir. Tire algumas e tente de novo.';
  }
  if (placement === null) {
    return 'Não dá pra montar os times com essas regras. Tire alguma.';
  }
  return { model, placement };
}

/**
 * Confere se as regras têm solução nesse pool e nesses tamanhos. Devolve a
 * mensagem (pt-BR, pra UI mostrar) ou `null` se dá. Par com id fora do pool é
 * ignorado.
 */
export function validateRules(
  pool: readonly Player[],
  sizes: readonly number[],
  rules: DrawRules,
): string | null {
  const checked = checkRules(pool, sizes, rules);
  return typeof checked === 'string' ? checked : null;
}

function violations(groups: readonly Player[][], m: RuleModel): number {
  const teamOf = new Map<string, number>();
  groups.forEach((g, t) => {
    for (const p of g) teamOf.set(p.id, t);
  });
  let v = 0;
  for (const [a, b] of m.together) if (teamOf.get(a) !== teamOf.get(b)) v++;
  for (const [a, b] of m.apartPairs) if (teamOf.get(a) === teamOf.get(b)) v++;
  return v;
}

function costWithRules(groups: readonly Player[][], m: RuleModel): number {
  return cost(groups) + violations(groups, m) * VIOLATION;
}

/** Arranjo inicial que respeita as regras: blocos primeiro, serpentina no resto. */
function seedWithRules(
  m: RuleModel,
  placement: readonly number[],
  ordered: readonly Player[],
  sizes: readonly number[],
): Player[][] {
  const groups: Player[][] = sizes.map(() => []);
  placement.forEach((t, b) => {
    if (t >= 0) groups[t]!.push(...m.blocks[b]!);
  });
  const rest = ordered.filter((p) => placement[m.blockOf.get(p.id)!]! < 0);
  return snakeFill(groups, rest, sizes);
}

/** Índices, dentro de `g`, dos jogadores do bloco `b`. */
function indicesOfBlock(g: readonly Player[], b: number, m: RuleModel): number[] {
  const out: number[] = [];
  g.forEach((p, i) => {
    if (m.blockOf.get(p.id) === b) out.push(i);
  });
  return out;
}

/**
 * Completa `idx` até `n` com jogadores soltos (bloco de um) de `g`, sorteados.
 * Devolve false se não houver soltos suficientes.
 */
function padWithSingles(
  idx: number[],
  g: readonly Player[],
  n: number,
  m: RuleModel,
  rng: () => number,
): boolean {
  const singles: number[] = [];
  g.forEach((p, i) => {
    if (m.blocks[m.blockOf.get(p.id)!]!.length === 1 && !idx.includes(i)) {
      singles.push(i);
    }
  });
  const need = n - idx.length;
  if (singles.length < need) return false;
  for (let k = 0; k < need; k++) {
    const pick = k + Math.floor(rng() * (singles.length - k));
    const tmp = singles[k]!;
    singles[k] = singles[pick]!;
    singles[pick] = tmp;
    idx.push(singles[k]!);
  }
  return true;
}

/**
 * A busca local de `improve`, mas movendo BLOCOS: um bloco de 3 troca de time
 * com 3 jogadores (o bloco do outro lado completado com soltos), então o
 * `together` nunca quebra. Troca que viola um `apart` leva a penalidade e é
 * revertida — partindo de um arranjo válido, termina válido.
 */
function improveWithRules(
  groups: Player[][],
  rng: () => number,
  m: RuleModel,
): number {
  const numTeams = groups.length;
  let current = costWithRules(groups, m);
  for (let k = 0; k < ITERATIONS; k++) {
    const ta = Math.floor(rng() * numTeams);
    let tb = Math.floor(rng() * numTeams);
    if (ta === tb) tb = (tb + 1) % numTeams;

    const ga = groups[ta]!;
    const gb = groups[tb]!;
    const pa = ga[Math.floor(rng() * ga.length)]!;
    const pb = gb[Math.floor(rng() * gb.length)]!;

    const ia = indicesOfBlock(ga, m.blockOf.get(pa.id)!, m);
    const ib = indicesOfBlock(gb, m.blockOf.get(pb.id)!, m);
    const ok =
      ia.length < ib.length
        ? padWithSingles(ia, ga, ib.length, m, rng)
        : padWithSingles(ib, gb, ia.length, m, rng);
    if (!ok) continue;

    const swapAll = () => {
      for (let x = 0; x < ia.length; x++) {
        const tmp = ga[ia[x]!]!;
        ga[ia[x]!] = gb[ib[x]!]!;
        gb[ib[x]!] = tmp;
      }
    };

    swapAll();
    const next = costWithRules(groups, m);
    if (next <= current) {
      current = next;
    } else {
      swapAll(); // reverte
    }
  }
  return current;
}

function hasRules(rules: DrawRules | undefined): rules is DrawRules {
  return !!rules && (rules.together.length > 0 || rules.apart.length > 0);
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
 *
 * Com `rules` (pares de ids juntos/separados), lança se elas não tiverem
 * solução — a UI confere antes com `validateRules`. Os blocos `together` entram
 * no time antes da serpentina, a busca move blocos inteiros e o custo leva uma
 * penalidade enorme por regra quebrada. Sem regras (ou só com pares órfãos), o
 * caminho é exatamente o de antes: mesma seed, mesmo resultado.
 */
export function drawTeams(
  pool: readonly Player[],
  sizes: readonly number[],
  seed?: number,
  starterSeed?: number,
  rules?: DrawRules,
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

  let checked: { model: RuleModel; placement: number[] } | null = null;
  if (hasRules(rules)) {
    const c = checkRules(pool, sizes, rules);
    if (typeof c === 'string') throw new Error(c);
    // Só pares órfãos: nada a respeitar, segue o caminho sem regras.
    if (c.model.together.length > 0 || c.model.apartPairs.length > 0) checked = c;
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
    if (checked) {
      const { model } = checked;
      const placed = placeBlocks(model, sizes, rng);
      const placement = Array.isArray(placed) ? placed : checked.placement;
      const candidate = seedWithRules(model, placement, ordered, sizes);
      const c = improveWithRules(candidate, rng, model);
      if (c < best) {
        best = c;
        groups = candidate;
      }
      continue;
    }
    const candidate = snakeDraft(ordered, sizes);
    const c = improve(candidate, rng);
    if (c < best) {
      best = c;
      groups = candidate;
    }
  }

  // Rede de segurança: todo reinício parte de um arranjo válido e a busca só
  // aceita troca que não piora, então isto não deveria acontecer. Se acontecer,
  // fica a solução do retrocesso — regra vale mais que equilíbrio.
  if (checked && violations(groups, checked.model) > 0) {
    const ordered = pool.slice().sort((a, b) => b.skill - a.skill);
    groups = seedWithRules(checked.model, checked.placement, ordered, sizes);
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

  if (hasRules(rules)) {
    // Do jeito que vieram (órfãos inclusos): re-sortear repassa adiante e o
    // órfão volta a valer se o jogador voltar ao pool.
    result.rules = {
      together: rules.together.map(([a, b]) => [a, b]),
      apart: rules.apart.map(([a, b]) => [a, b]),
    };
  }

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

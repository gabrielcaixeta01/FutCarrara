/**
 * Casa uma lista de confirmados colada do WhatsApp contra o elenco.
 *
 * Função pura: não toca em storage nem em React. A UI decide o que fazer com
 * ambíguos e desconhecidos — aqui só se diz quem bateu com quem.
 */
import type { Player } from '@/types';
import { normalizeText } from '@/lib/utils';

export interface MatchedEntry {
  /** O nome como veio na lista, já sem numeração. */
  raw: string;
  player: Player;
}

export interface AmbiguousEntry {
  raw: string;
  /** Dois ou mais jogadores ativos batem com o mesmo texto. */
  candidates: Player[];
}

export interface MatchListResult {
  matched: MatchedEntry[];
  ambiguous: AmbiguousEntry[];
  /** Nomes que não bateram com ninguém. Viram visitante, se o admin quiser. */
  unknown: string[];
}

/**
 * Invisíveis que o WhatsApp cola junto: zero-width (200B–200D), word joiner
 * (2060), seletor de emoji (FE0F) e BOM (FEFF). Vêm no meio da linha e
 * quebrariam o match silenciosamente.
 *
 * Sempre por escape, nunca o caractere cru — pelo mesmo motivo do
 * `normalizeText`: byte invisível no código some num merge sem dar erro.
 */
const INVISIBLE = /[\u200B-\u200D\u2060\uFE0F\uFEFF]/g;

/** "1.", "1)", "1 -", "•", "-" no começo da linha. */
const BULLET = /^(?:\d+\s*[.)\-–:]?|[-–•*·])\s+/;

/** A linha começa com número? Ex.: "10. Caixeta". */
const NUMBERED = /^\d+\s*[.)\-–:]?\s+/;

/**
 * Quebra o texto colado em nomes.
 *
 * Se alguma linha for numerada, só as numeradas contam — é o que faz o
 * cabeçalho ("Fut Sabado 9:00 Real") sumir sozinho, sem heurística de data.
 */
function parseEntries(text: string): string[] {
  const lines = text
    .replace(INVISIBLE, '')
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l !== '');

  // Numeração presente = lista de verdade: linha sem numeração nem bullet é
  // cabeçalho ("Fut Sabado 9:00 Real") e cai fora sozinha, sem heurística de data.
  const source = lines.some((l) => NUMBERED.test(l))
    ? lines.filter((l) => BULLET.test(l))
    : lines;

  return source.map((l) => l.replace(BULLET, '').trim()).filter((l) => l !== '');
}

/**
 * Acha os candidatos de um nome colado, do critério mais forte pro mais fraco.
 * Para no primeiro critério que devolve alguém: nome exato ganha de prefixo,
 * que ganha de "contém". Assim "Aquino" não fica ambíguo com "Lucas Aquino".
 */
function candidatesFor(raw: string, roster: readonly Player[]): Player[] {
  const q = normalizeText(raw);
  if (q === '') return [];

  const exact = roster.filter((p) => normalizeText(p.name) === q);
  if (exact.length > 0) return exact;

  const prefix = roster.filter((p) => normalizeText(p.name).startsWith(q));
  if (prefix.length > 0) return prefix;

  // Os dois sentidos: "Thiago Machado" na lista casa com "Thiago M" no elenco,
  // e "Guilherme" casa com "Guilherme Galo".
  return roster.filter((p) => {
    const name = normalizeText(p.name);
    return name.includes(q) || q.includes(name);
  });
}

/**
 * Casa a lista colada contra os jogadores **ativos** do elenco. Aposentado
 * nunca é sugerido — ele não entra no sorteio.
 *
 * Nome repetido na lista entra uma vez só; a ordem é a da colagem.
 */
export function matchList(
  text: string,
  roster: readonly Player[],
): MatchListResult {
  const active = roster.filter((p) => p.active);

  const matched: MatchedEntry[] = [];
  const ambiguous: AmbiguousEntry[] = [];
  const unknown: string[] = [];

  const takenIds = new Set<string>();
  const seenRaw = new Set<string>();

  for (const raw of parseEntries(text)) {
    const key = normalizeText(raw);
    if (seenRaw.has(key)) continue;
    seenRaw.add(key);

    const candidates = candidatesFor(raw, active);

    if (candidates.length === 0) {
      unknown.push(raw);
      continue;
    }

    if (candidates.length > 1) {
      ambiguous.push({ raw, candidates });
      continue;
    }

    const player = candidates[0]!;
    if (takenIds.has(player.id)) continue;
    takenIds.add(player.id);
    matched.push({ raw, player });
  }

  return { matched, ambiguous, unknown };
}

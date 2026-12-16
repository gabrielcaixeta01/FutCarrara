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
 * Cada linha é uma pessoa: se duas apontam pro mesmo jogador, o nome exato fica
 * com ele (senão, a primeira) e a outra vira desconhecida, pra poder entrar
 * como visitante. A ordem é a da colagem.
 */
export function matchList(
  text: string,
  roster: readonly Player[],
): MatchListResult {
  const active = roster.filter((p) => p.active);
  const entries = parseEntries(text).map((raw) => ({
    raw,
    candidates: candidatesFor(raw, active),
  }));

  // Quem fica com cada jogador: primeiro os nomes exatos, depois o resto.
  const isExact = ({ raw, candidates }: (typeof entries)[number]) =>
    normalizeText(candidates[0]!.name) === normalizeText(raw);
  const single = entries.filter((e) => e.candidates.length === 1);
  const owners = new Map<string, (typeof entries)[number]>();
  for (const e of [...single.filter(isExact), ...single]) {
    const { id } = e.candidates[0]!;
    if (!owners.has(id)) owners.set(id, e);
  }

  const matched: MatchedEntry[] = [];
  const ambiguous: AmbiguousEntry[] = [];
  const unknown: string[] = [];

  // Ambíguos e desconhecidos são identificados pelo texto na UI: repetido
  // ganha número ("Zé (2)").
  const seen = new Map<string, number>();
  const label = (raw: string) => {
    const key = normalizeText(raw);
    const n = (seen.get(key) ?? 0) + 1;
    seen.set(key, n);
    return n === 1 ? raw : `${raw} (${n})`;
  };

  for (const entry of entries) {
    const { raw, candidates } = entry;
    if (candidates.length > 1) {
      ambiguous.push({ raw: label(raw), candidates });
      continue;
    }

    const player = candidates[0];
    if (player && owners.get(player.id) === entry) {
      matched.push({ raw, player });
    } else {
      unknown.push(label(raw));
    }
  }

  return { matched, ambiguous, unknown };
}

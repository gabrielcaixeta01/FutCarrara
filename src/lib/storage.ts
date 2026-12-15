/**
 * Único módulo que toca storage do navegador — hoje só o sessionStorage, para
 * dados transitórios: o resultado do sorteio (de /sorteio até /resultado), a
 * seleção em andamento (sobrevive a um reload acidental no meio dos toques) e a
 * seed cuja revelação em pacotinho já foi vista, e a marca de "abertura já tocou". Todos morrem quando o app fecha.
 *
 * O elenco NÃO passa por aqui: é lista estática em `lib/roster.ts`, editada no
 * código. O app não persiste nada do usuário além da sessão.
 *
 * Regras (CLAUDE.md):
 * - Nenhum acesso no top-level (quebraria o SSR do Next); só em useEffect/handler.
 * - Toda leitura passa por guard: try/catch no parse + validação de shape.
 *   Dado corrompido ou de versão antiga nunca derruba o app.
 */
import type { Player, Skill, Team, DrawResult, DrawRules } from '@/types';

const RESULT_KEY = 'futcarrara:lastResult';
const SELECTION_KEY = 'futcarrara:selection';
const REVEAL_KEY = 'futcarrara:revealSeen';
/** Exportada: o script inline do layout lê a mesma chave antes da hidratação. */
export const SPLASH_SEEN_KEY = 'futcarrara:splashSeen';

/** sessionStorage para o resultado do sorteio (transitório, some ao fechar). */
function ss(): Storage | null {
  try {
    if (typeof window === 'undefined') return null;
    return window.sessionStorage;
  } catch {
    return null;
  }
}

// --- Guards de shape --------------------------------------------------------

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null;
}

function isSkill(v: unknown): v is Skill {
  // Número entre 0 e 5, em passos de 0.5. Rejeita 3.7, 6, NaN, string.
  return (
    typeof v === 'number' &&
    Number.isFinite(v) &&
    v >= 0 &&
    v <= 5 &&
    v * 2 === Math.trunc(v * 2)
  );
}

function isPlayer(v: unknown): v is Player {
  return (
    isRecord(v) &&
    typeof v.id === 'string' &&
    typeof v.name === 'string' &&
    isSkill(v.skill) &&
    typeof v.active === 'boolean'
  );
}


function isStarters(v: unknown): v is [number, number] {
  return (
    Array.isArray(v) &&
    v.length === 2 &&
    typeof v[0] === 'number' &&
    typeof v[1] === 'number'
  );
}

function isIdPair(v: unknown): v is [string, string] {
  return (
    Array.isArray(v) &&
    v.length === 2 &&
    typeof v[0] === 'string' &&
    typeof v[1] === 'string'
  );
}

function isDrawRules(v: unknown): v is DrawRules {
  return (
    isRecord(v) &&
    Array.isArray(v.together) &&
    v.together.every(isIdPair) &&
    Array.isArray(v.apart) &&
    v.apart.every(isIdPair)
  );
}

function isTeam(v: unknown): v is Team {
  return (
    isRecord(v) &&
    Array.isArray(v.players) &&
    v.players.every(isPlayer) &&
    typeof v.total === 'number' &&
    typeof v.avg === 'number'
  );
}

function isDrawResult(v: unknown): v is DrawResult {
  return (
    isRecord(v) &&
    Array.isArray(v.teams) &&
    v.teams.every(isTeam) &&
    typeof v.seed === 'number' &&
    typeof v.spread === 'number' &&
    typeof v.avgSpread === 'number' &&
    (v.starters === undefined || isStarters(v.starters)) &&
    (v.next === undefined || typeof v.next === 'number') &&
    (v.starterSeed === undefined || typeof v.starterSeed === 'number') &&
    (v.rules === undefined || isDrawRules(v.rules))
  );
}

// --- Último resultado (transitório) -----------------------------------------
// Snapshot completo do sorteio recém-feito, incluindo visitantes (que não
// existem no elenco). É como a tela de resultado recebe os times.

export function saveLastResult(result: DrawResult): void {
  const store = ss();
  if (!store) return;
  try {
    store.setItem(RESULT_KEY, JSON.stringify(result));
  } catch {
    // best-effort.
  }
}

export function loadLastResult(): DrawResult | null {
  const store = ss();
  if (!store) return null;
  try {
    const raw = store.getItem(RESULT_KEY);
    if (raw === null) return null;
    const parsed: unknown = JSON.parse(raw);
    return isDrawResult(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

// --- Revelação já vista (transitória) ----------------------------------------
// Seed do último sorteio cujo pacotinho já foi aberto. Recarregar /resultado (ou
// voltar pra ela) não revela de novo; um sorteio novo tem seed nova e revela.
// Guarda só o número.

/** A abertura já tocou nesta sessão? Reload (ex.: deploy novo) não repete. */
export function hasSeenSplash(): boolean {
  const store = ss();
  if (!store) return false;
  try {
    return store.getItem(SPLASH_SEEN_KEY) === '1';
  } catch {
    return false;
  }
}

export function markSplashSeen(): void {
  const store = ss();
  if (!store) return;
  try {
    store.setItem(SPLASH_SEEN_KEY, '1');
  } catch {
    // Storage cheio ou bloqueado: pior caso, a abertura toca de novo.
  }
}

export function markRevealSeen(seed: number): void {
  const store = ss();
  if (!store) return;
  try {
    store.setItem(REVEAL_KEY, String(seed));
  } catch {
    // best-effort.
  }
}

export function hasSeenReveal(seed: number): boolean {
  const store = ss();
  if (!store) return false;
  try {
    // Comparação exata do texto: lixo ou string vazia nunca bate com uma seed.
    return Number.isFinite(seed) && store.getItem(REVEAL_KEY) === String(seed);
  } catch {
    return false;
  }
}

// --- Seleção em andamento (transitória) --------------------------------------
// Ids do elenco marcados + visitantes da tela de sorteio. Um reload no meio da
// seleção (troca de app no celular recarrega a página) não apaga 20 toques.

export interface DrawSelection {
  selectedIds: string[];
  guests: Player[];
  /** Regras juntos/separados em montagem. Ausente em seleções antigas. */
  rules?: DrawRules;
}

function isDrawSelection(v: unknown): v is DrawSelection {
  return (
    isRecord(v) &&
    Array.isArray(v.selectedIds) &&
    v.selectedIds.every((id) => typeof id === 'string') &&
    Array.isArray(v.guests) &&
    v.guests.every(isPlayer) &&
    (v.rules === undefined || isDrawRules(v.rules))
  );
}

export function saveSelection(selection: DrawSelection): void {
  const store = ss();
  if (!store) return;
  try {
    store.setItem(SELECTION_KEY, JSON.stringify(selection));
  } catch {
    // best-effort.
  }
}

export function loadSelection(): DrawSelection | null {
  const store = ss();
  if (!store) return null;
  try {
    const raw = store.getItem(SELECTION_KEY);
    if (raw === null) return null;
    const parsed: unknown = JSON.parse(raw);
    return isDrawSelection(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

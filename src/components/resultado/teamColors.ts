import type { ClubName } from '@/lib/teams';

/**
 * Cor por clube. Strings de classe completas (Tailwind não gera classes
 * montadas dinamicamente). A cor viaja junto do nome — Palmeiras é sempre verde,
 * mesmo quando cai no time 3. O Record garante (em compile-time) uma cor por
 * clube listado em lib/teams.ts.
 */
type ColorSet = {
  dot: string;
  text: string;
  border: string;
  soft: string;
  /** Fundo cheio, com contraste pra texto claro (confronto). */
  solid: string;
};

const COLORS: Record<ClubName, ColorSet> = {
  Flamengo: { dot: 'bg-red-400', text: 'text-red-700', border: 'border-red-500/40', soft: 'bg-red-500/10', solid: 'bg-red-700' },
  Palmeiras: { dot: 'bg-green-400', text: 'text-green-700', border: 'border-green-500/40', soft: 'bg-green-500/10', solid: 'bg-green-700' },
  Corinthians: { dot: 'bg-zinc-400', text: 'text-zinc-700', border: 'border-zinc-500/40', soft: 'bg-zinc-500/10', solid: 'bg-zinc-800' },
  'São Paulo': { dot: 'bg-rose-400', text: 'text-rose-700', border: 'border-rose-500/40', soft: 'bg-rose-500/10', solid: 'bg-rose-700' },
  Santos: { dot: 'bg-slate-400', text: 'text-slate-700', border: 'border-slate-500/40', soft: 'bg-slate-500/10', solid: 'bg-slate-800' },
  Vasco: { dot: 'bg-stone-400', text: 'text-stone-700', border: 'border-stone-500/40', soft: 'bg-stone-500/10', solid: 'bg-stone-800' },
  Fluminense: { dot: 'bg-emerald-400', text: 'text-emerald-700', border: 'border-emerald-500/40', soft: 'bg-emerald-500/10', solid: 'bg-emerald-700' },
  Botafogo: { dot: 'bg-neutral-400', text: 'text-neutral-700', border: 'border-neutral-500/40', soft: 'bg-neutral-500/10', solid: 'bg-neutral-800' },
  Grêmio: { dot: 'bg-sky-400', text: 'text-sky-700', border: 'border-sky-500/40', soft: 'bg-sky-500/10', solid: 'bg-sky-700' },
  Internacional: { dot: 'bg-red-400', text: 'text-red-700', border: 'border-red-500/40', soft: 'bg-red-500/10', solid: 'bg-red-700' },
  Cruzeiro: { dot: 'bg-blue-400', text: 'text-blue-700', border: 'border-blue-500/40', soft: 'bg-blue-500/10', solid: 'bg-blue-700' },
  'Atlético-MG': { dot: 'bg-yellow-400', text: 'text-yellow-700', border: 'border-yellow-500/40', soft: 'bg-yellow-500/10', solid: 'bg-yellow-700' },
};

export function clubColor(name: ClubName): ColorSet {
  return COLORS[name];
}

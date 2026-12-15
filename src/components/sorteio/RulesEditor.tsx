'use client';

import { useMemo, useState } from 'react';
import { Link2, Link2Off, X } from 'lucide-react';
import type { DrawRules, Player } from '@/types';
import { validateRules } from '@/lib/balance';
import { cn } from '@/lib/utils';

interface Props {
  players: readonly Player[];
  /** Arranjo que vai ser sorteado; `null` quando o total não fecha. */
  sizes: readonly number[] | null;
  rules: DrawRules;
  onChange: (rules: DrawRules) => void;
}

type Kind = 'together' | 'apart';

const SELECT_CLASS =
  'h-10 min-w-0 flex-1 rounded-xl border border-line bg-paper px-2 text-sm text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-field';

/**
 * Regras "juntos"/"separados" antes do sorteio. Só monta o parâmetro de
 * `drawTeams`; quem diz se a regra é possível é `validateRules`. Regra com
 * jogador desmarcado fica na lista, esmaecida ("inativa"): volta a valer se ele
 * voltar à seleção.
 */
export function RulesEditor({ players, sizes, rules, onChange }: Props) {
  const [a, setA] = useState('');
  const [b, setB] = useState('');
  const [open, setOpen] = useState(false);

  const names = useMemo(
    () => new Map(players.map((p) => [p.id, p.name])),
    [players],
  );
  const sorted = useMemo(
    () =>
      [...players].sort((x, y) => x.name.localeCompare(y.name, 'pt-BR')),
    [players],
  );

  const error = sizes ? validateRules(players, sizes, rules) : null;
  const count = rules.together.length + rules.apart.length;

  function add(kind: Kind) {
    if (!a || !b || a === b) return;
    onChange({ ...rules, [kind]: [...rules[kind], [a, b]] });
    setA('');
    setB('');
  }

  function remove(kind: Kind, index: number) {
    onChange({ ...rules, [kind]: rules[kind].filter((_, i) => i !== index) });
  }

  const canAdd = a !== '' && b !== '' && a !== b;

  function chips(kind: Kind) {
    return rules[kind].map(([x, y], i) => {
      const active = names.has(x) && names.has(y);
      return (
        <li
          key={`${kind}-${x}-${y}-${i}`}
          className={cn(
            'flex items-center gap-2 rounded-full border border-line bg-paper-soft py-1 pl-3 pr-1 text-sm text-ink',
            !active && 'opacity-50',
          )}
        >
          {kind === 'together' ? (
            <Link2 className="size-4 shrink-0 text-field" />
          ) : (
            <Link2Off className="size-4 shrink-0 text-ball" />
          )}
          <span className="min-w-0 flex-1 truncate">
            {kind === 'together' ? 'Juntos' : 'Separados'}:{' '}
            {names.get(x) ?? 'fora da seleção'} e{' '}
            {names.get(y) ?? 'fora da seleção'}
          </span>
          {!active && (
            <span className="shrink-0 text-xs text-ink-soft">inativa</span>
          )}
          <button
            type="button"
            aria-label="Remover regra"
            onClick={() => remove(kind, i)}
            className="grid size-7 shrink-0 place-items-center rounded-full text-ink-soft hover:bg-line/50 hover:text-ink"
          >
            <X className="size-4" />
          </button>
        </li>
      );
    });
  }

  // Recolhido até alguém pedir: o painel aparecendo sozinho no 2º toque
  // empurrava a lista pra baixo no meio da marcação.
  if (!open && count === 0) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex h-12 w-full items-center justify-center gap-2 rounded-xl border border-dashed border-line font-medium text-ink-soft transition-colors hover:border-field hover:text-field"
      >
        <Link2 className="size-5" />
        Regras do sorteio
      </button>
    );
  }

  return (
    <section
      aria-label="Regras do sorteio"
      className="space-y-3 rounded-2xl border border-line bg-paper-soft p-3"
    >
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-sm font-bold text-ink">Regras do sorteio</h2>
        {count === 0 && (
          <button
            type="button"
            aria-label="Fechar regras"
            onClick={() => setOpen(false)}
            className="grid size-8 place-items-center rounded-full text-ink-soft hover:bg-line/50 hover:text-ink"
          >
            <X className="size-4" />
          </button>
        )}
      </div>
      {players.length < 2 && (
        <p className="text-sm text-ink-soft">
          Marque pelo menos 2 jogadores pra criar uma regra.
        </p>
      )}

      <div className="flex gap-2">
        <select
          aria-label="Jogador A"
          value={a}
          onChange={(e) => setA(e.target.value)}
          className={SELECT_CLASS}
        >
          <option value="">Jogador…</option>
          {sorted.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
        <select
          aria-label="Jogador B"
          value={b}
          onChange={(e) => setB(e.target.value)}
          className={SELECT_CLASS}
        >
          <option value="">Jogador…</option>
          {sorted.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
      </div>

      <div className="flex gap-2">
        <button
          type="button"
          disabled={!canAdd}
          onClick={() => add('together')}
          className="h-10 flex-1 rounded-xl border border-line text-sm font-medium text-ink transition-colors hover:border-field hover:text-field disabled:opacity-40"
        >
          Juntos
        </button>
        <button
          type="button"
          disabled={!canAdd}
          onClick={() => add('apart')}
          className="h-10 flex-1 rounded-xl border border-line text-sm font-medium text-ink transition-colors hover:border-ball hover:text-ball disabled:opacity-40"
        >
          Separados
        </button>
      </div>

      {count > 0 && (
        <ul className="space-y-1.5">
          {chips('together')}
          {chips('apart')}
        </ul>
      )}

      {error && (
        <p role="alert" className="text-sm font-medium text-ball">
          {error}
        </p>
      )}
    </section>
  );
}

'use client';

import { useEffect, useRef, useState } from 'react';
import { Copy, Plus, X } from 'lucide-react';
import type { Player, Skill } from '@/types';
import { ROSTER } from '@/lib/roster';
import { overallOf } from '@/lib/cards';
import { flatStats, skillForOverall, START_OVERALL } from '@/lib/skillSlider';
import { normalizeText } from '@/lib/utils';
import { PlayerCard } from '@/components/cards/PlayerCard';
import { OverallSlider } from '@/components/ui/OverallSlider';
import { SearchField } from '@/components/ui/SearchField';

interface Props {
  /** Aberto pela barra de ferramentas (`SorteioTools`). */
  open: boolean;
  onClose: () => void;
  onAdd: (name: string, skill: Skill, overall: number) => void;
}

/** Botão "+ Visitante" que abre um input pra cadastrar visitantes em série. */
export function GuestAdder({ open, onClose, onAdd }: Props) {
  const [name, setName] = useState('');
  /** O overall é o que se vê; o skill é o que o sorteio usa. */
  const [level, setLevel] = useState(() => ({
    overall: START_OVERALL,
    skill: skillForOverall(START_OVERALL),
  }));
  const [copying, setCopying] = useState(false);
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;
    onAdd(trimmed, level.skill, level.overall);
    setName('');
    setLevel({
      overall: START_OVERALL,
      skill: skillForOverall(START_OVERALL),
    });
    inputRef.current?.focus();
  }

  const matches = copying
    ? ROSTER.filter(
        (p) =>
          p.active &&
          normalizeText(p.name).includes(normalizeText(query.trim())),
      ).slice(0, 6)
    : [];

  const preview: Player = {
    id: 'preview',
    name: name.trim() || 'Visitante',
    skill: level.skill,
    stats: flatStats(level.overall),
    active: true,
    guest: true,
  };

  if (!open) return null;

  return (
    <form onSubmit={submit} className="space-y-3">
      <div className="flex items-center gap-2">
        <input
          ref={inputRef}
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Nome do visitante"
          autoComplete="off"
          className="h-12 min-w-0 flex-1 rounded-xl border border-line bg-paper-soft px-4 text-base text-ink placeholder:text-ink-soft/75 focus:border-field focus:outline-none focus-visible:ring-2 focus-visible:ring-field"
        />
        <button
          type="submit"
          disabled={!name.trim()}
          className="flex h-12 shrink-0 items-center gap-1 rounded-xl bg-field px-4 font-semibold text-paper transition-colors hover:bg-field-soft disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Plus className="size-5" />
          Incluir
        </button>
        <button
          type="button"
          aria-label="Fechar"
          onClick={() => {
            onClose();
            setName('');
            setLevel({
              overall: START_OVERALL,
              skill: skillForOverall(START_OVERALL),
            });
            setCopying(false);
            setQuery('');
          }}
          className="flex size-12 shrink-0 items-center justify-center rounded-xl text-ink-soft transition-colors hover:bg-paper-soft hover:text-ink"
        >
          <X className="size-5" />
        </button>
      </div>

      <div className="flex items-center gap-3">
        <div className="w-28 shrink-0 [&>article]:w-full">
          <PlayerCard player={preview} size="sm" />
        </div>
        <div className="min-w-0 flex-1 space-y-2">
          <OverallSlider
            value={level.overall}
            onChange={(overall) =>
              setLevel({ overall, skill: skillForOverall(overall) })
            }
            ariaLabel="Overall do visitante"
          />
          <button
            type="button"
            onClick={() => setCopying((v) => !v)}
            className="flex items-center gap-1.5 text-xs font-medium text-ink-soft transition-colors hover:text-field"
          >
            <Copy className="size-4" />
            Copiar de um jogador
          </button>
        </div>
      </div>

      {copying && (
        <div className="space-y-2">
          <SearchField
            value={query}
            onChange={setQuery}
            ariaLabel="Buscar jogador para copiar"
          />
          <ul className="space-y-1">
            {matches.map((p) => (
              <li key={p.id}>
                <button
                  type="button"
                  onClick={() => {
                    // O skill vem do jogador, não do número da carta.
                    setLevel({ overall: overallOf(p), skill: p.skill });
                    setCopying(false);
                    setQuery('');
                  }}
                  className="h-11 w-full rounded-xl border border-line bg-paper-soft px-3 text-left text-sm text-ink hover:border-field"
                >
                  {p.name}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </form>
  );
}

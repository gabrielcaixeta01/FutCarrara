'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { ClipboardList, Check, Plus, X } from 'lucide-react';
import type { Player } from '@/types';
import { matchList } from '@/lib/parseList';
import { cn } from '@/lib/utils';

interface Props {
  /** Elenco inteiro; o match ignora aposentado sozinho. */
  roster: readonly Player[];
  /** Substitui a seleção do elenco pelos ids da lista. Visitantes não mexem. */
  onApply: (ids: string[]) => void;
  /** Cadastra um nome não identificado como visitante. */
  onAddGuest: (name: string) => void;
}

/**
 * "Colar lista": cola o texto do WhatsApp e pré-seleciona quem foi reconhecido.
 *
 * Mostra o resultado antes de aplicar — quem bateu, quem ficou ambíguo (o
 * admin escolhe) e quem não foi identificado (vira visitante num toque).
 */
export function PasteList({ roster, onApply, onAddGuest }: Props) {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState('');
  /** Escolha do admin nos ambíguos: texto colado → id do jogador. */
  const [picks, setPicks] = useState<Record<string, string>>({});
  /** Desconhecidos já viraram visitante — some o botão, não some da lista. */
  const [added, setAdded] = useState<string[]>([]);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (open) textareaRef.current?.focus();
  }, [open]);

  const result = useMemo(() => matchList(text, roster), [text, roster]);
  const hasText = text.trim() !== '';

  const ids = useMemo(() => {
    const picked = result.ambiguous
      .map((a) => picks[a.raw])
      .filter((id): id is string => id !== undefined);
    return [...result.matched.map((m) => m.player.id), ...picked];
  }, [result, picks]);

  function reset() {
    setText('');
    setPicks({});
    setAdded([]);
  }

  function close() {
    setOpen(false);
    reset();
  }

  function apply() {
    onApply(ids);
    close();
  }

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex h-12 w-full items-center justify-center gap-2 rounded-xl border border-dashed border-line font-medium text-ink-soft transition-colors hover:border-grass hover:text-grass-soft"
      >
        <ClipboardList className="size-5" />
        Colar lista
      </button>
    );
  }

  return (
    <div className="space-y-3 rounded-2xl border border-line bg-pitch-soft/40 p-3">
      <div className="flex items-start gap-2">
        <textarea
          ref={textareaRef}
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={5}
          placeholder={'Cole aqui a lista do grupo\n\n1. Fulano\n2. Beltrano'}
          className="min-h-32 min-w-0 flex-1 rounded-xl border border-line bg-pitch-soft px-4 py-3 text-base text-ink placeholder:text-ink-soft/60 focus:border-grass focus:outline-none focus-visible:ring-2 focus-visible:ring-grass"
        />
        <button
          type="button"
          aria-label="Fechar"
          onClick={close}
          className="flex size-12 shrink-0 items-center justify-center rounded-xl text-ink-soft transition-colors hover:bg-pitch-soft hover:text-ink"
        >
          <X className="size-5" />
        </button>
      </div>

      {hasText && (
        <div className="space-y-3">
          {result.matched.length > 0 && (
            <section className="space-y-2">
              <h2 className="text-xs font-semibold uppercase tracking-wide text-grass-soft">
                Reconhecidos · {result.matched.length}
              </h2>
              <ul className="flex flex-wrap gap-1.5">
                {result.matched.map((m) => (
                  <li
                    key={m.player.id}
                    className="flex items-center gap-1 rounded-lg bg-grass/15 px-2 py-1 text-sm text-grass-soft"
                  >
                    <Check className="size-3.5" />
                    {m.player.name}
                  </li>
                ))}
              </ul>
            </section>
          )}

          {result.ambiguous.length > 0 && (
            <section className="space-y-2">
              <h2 className="text-xs font-semibold uppercase tracking-wide text-ink-soft">
                Qual é? · {result.ambiguous.length}
              </h2>
              <ul className="space-y-2">
                {result.ambiguous.map((a) => (
                  <li key={a.raw} className="space-y-1">
                    <p className="text-sm text-ink-soft">“{a.raw}”</p>
                    <div className="flex flex-wrap gap-1.5">
                      {a.candidates.map((c) => (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() =>
                            setPicks((prev) =>
                              prev[a.raw] === c.id
                                ? // Segundo toque desmarca: ninguém dessa linha entra.
                                  Object.fromEntries(
                                    Object.entries(prev).filter(
                                      ([raw]) => raw !== a.raw,
                                    ),
                                  )
                                : { ...prev, [a.raw]: c.id },
                            )
                          }
                          className={cn(
                            'rounded-lg border px-2 py-1 text-sm transition-colors',
                            picks[a.raw] === c.id
                              ? 'border-grass bg-grass/15 text-grass-soft'
                              : 'border-line text-ink-soft hover:border-grass',
                          )}
                        >
                          {c.name}
                        </button>
                      ))}
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {result.unknown.length > 0 && (
            <section className="space-y-2">
              <h2 className="text-xs font-semibold uppercase tracking-wide text-ink-soft">
                Não identificados · {result.unknown.length}
              </h2>
              <ul className="flex flex-wrap gap-1.5">
                {result.unknown.map((name) => {
                  const done = added.includes(name);
                  return (
                    <li key={name}>
                      <button
                        type="button"
                        disabled={done}
                        onClick={() => {
                          onAddGuest(name);
                          setAdded((prev) => [...prev, name]);
                        }}
                        className={cn(
                          'flex items-center gap-1 rounded-lg border px-2 py-1 text-sm transition-colors',
                          done
                            ? 'border-grass/40 text-grass-soft'
                            : 'border-dashed border-line text-ink-soft hover:border-grass hover:text-grass-soft',
                        )}
                      >
                        {done ? (
                          <Check className="size-3.5" />
                        ) : (
                          <Plus className="size-3.5" />
                        )}
                        {name}
                      </button>
                    </li>
                  );
                })}
              </ul>
              <p className="text-xs text-ink-soft/75">
                Toque pra entrar como visitante.
              </p>
            </section>
          )}

          <button
            type="button"
            onClick={apply}
            disabled={ids.length === 0}
            className="h-12 w-full rounded-xl bg-grass font-semibold text-pitch transition-colors hover:bg-grass-soft disabled:cursor-not-allowed disabled:opacity-40"
          >
            Selecionar {ids.length}
          </button>
          <p className="text-center text-xs text-ink-soft/75">
            Substitui a seleção atual do elenco. Visitantes ficam.
          </p>
        </div>
      )}
    </div>
  );
}

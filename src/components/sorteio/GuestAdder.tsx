'use client';

import { useEffect, useRef, useState } from 'react';
import { Plus, X } from 'lucide-react';

interface Props {
  onAdd: (name: string) => void;
}

/** Botão "+ Visitante" que abre um input pra cadastrar visitantes em série. */
export function GuestAdder({ onAdd }: Props) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;
    onAdd(trimmed);
    setName('');
    inputRef.current?.focus();
  }

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex h-12 w-full items-center justify-center gap-2 rounded-xl border border-dashed border-line font-medium text-ink-soft transition-colors hover:border-field hover:text-field-soft"
      >
        <Plus className="size-5" />
        Adicionar visitante
      </button>
    );
  }

  return (
    <form onSubmit={submit} className="flex items-center gap-2">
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
        Add
      </button>
      <button
        type="button"
        aria-label="Fechar"
        onClick={() => {
          setOpen(false);
          setName('');
        }}
        className="flex size-12 shrink-0 items-center justify-center rounded-xl text-ink-soft transition-colors hover:bg-paper-soft hover:text-ink"
      >
        <X className="size-5" />
      </button>
    </form>
  );
}

'use client';

import { useEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import type { Player } from '@/types';
import { levelLabel } from '@/lib/levels';
import { PlayerCard } from '@/components/cards/PlayerCard';

interface Props {
  /** Lista por onde as setas andam, na ordem em que aparece na tela. */
  players: readonly Player[];
  /** Jogador aberto; `null` = fechado. */
  openId: string | null;
  onChange: (id: string | null) => void;
}

/** Distância mínima do arrasto (px) pra trocar de carta. */
const SWIPE_PX = 50;

const NAV_CLASS =
  'grid size-12 shrink-0 place-items-center rounded-full border border-line bg-paper-raised text-ink transition-colors hover:bg-paper-soft disabled:opacity-30 focus:outline-none focus-visible:ring-2 focus-visible:ring-field';

/**
 * Carta em tamanho grande, por cima da tela. É um `<dialog>` modal nativo:
 * foco preso, Esc fecha. Setas do teclado, botões e arrasto trocam de carta.
 */
export function CardViewer({ players, openId, onChange }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const touchX = useRef<number | null>(null);
  const index = players.findIndex((p) => p.id === openId);
  const player = players[index];
  const open = player !== undefined;

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog || !open) return;
    dialog.showModal();
    return () => dialog.close();
  }, [open]);

  function go(delta: number) {
    const next = players[index + delta];
    if (next) onChange(next.id);
  }

  if (!player) return null;

  return (
    <dialog
      ref={ref}
      aria-label={`Carta de ${player.name}`}
      onCancel={(e) => {
        e.preventDefault();
        onChange(null);
      }}
      onKeyDown={(e) => {
        if (e.key === 'ArrowLeft') go(-1);
        if (e.key === 'ArrowRight') go(1);
      }}
      onClick={(e) => {
        // Toque fora do conteúdo (no próprio dialog) fecha.
        if (e.target === e.currentTarget) onChange(null);
      }}
      onTouchStart={(e) => {
        touchX.current = e.touches[0]?.clientX ?? null;
      }}
      onTouchEnd={(e) => {
        const start = touchX.current;
        const end = e.changedTouches[0]?.clientX;
        touchX.current = null;
        if (start === null || end === undefined) return;
        if (Math.abs(end - start) >= SWIPE_PX) go(end < start ? 1 : -1);
      }}
      className="m-0 touch-pinch-zoom overscroll-contain h-dvh max-h-none w-screen max-w-none bg-ink/80 p-4 backdrop:bg-transparent open:flex open:flex-col open:items-center open:justify-center open:gap-4"
    >
      {/* Largura limitada também pela altura: a carta nunca estoura a tela. */}
      <div
        key={player.id}
        className="team-reveal w-[min(100%,22rem,calc((100dvh-12rem)*0.715))] drop-shadow-2xl [&>article]:w-full"
      >
        <PlayerCard player={player} />
      </div>

      <div className="flex w-full max-w-sm items-center gap-3">
        <button
          type="button"
          aria-label="Carta anterior"
          disabled={index === 0}
          onClick={() => go(-1)}
          className={NAV_CLASS}
        >
          <ChevronLeft className="size-6" />
        </button>
        <p className="min-w-0 flex-1 text-center text-paper" aria-live="polite">
          <span className="block truncate font-display text-xl uppercase leading-tight">
            {player.name}
          </span>
          <span className="block text-xs text-paper/80">
            {levelLabel(player.skill)}
            {player.active ? '' : ' · aposentado'} · {index + 1} de{' '}
            {players.length}
          </span>
        </p>
        <button
          type="button"
          aria-label="Próxima carta"
          disabled={index === players.length - 1}
          onClick={() => go(1)}
          className={NAV_CLASS}
        >
          <ChevronRight className="size-6" />
        </button>
      </div>

      <button
        type="button"
        onClick={() => onChange(null)}
        className="flex h-11 items-center gap-2 rounded-full border border-line bg-paper-raised px-5 text-sm font-semibold text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-field"
      >
        <X className="size-4" />
        Fechar
      </button>
    </dialog>
  );
}

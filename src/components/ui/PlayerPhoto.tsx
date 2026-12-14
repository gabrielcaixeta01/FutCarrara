'use client';

import { useState } from 'react';
import { cn } from '@/lib/utils';
import { colorIndexOf, initialsOf } from '@/lib/initials';

type PhotoSize = 'sm' | 'md' | 'lg' | 'fill';

interface Props {
  name: string;
  photo?: string;
  /** `fill` ocupa o pai (a janela da carta); os demais são caixas quadradas fixas. */
  size: PhotoSize;
  className?: string;
}

const SIZE: Record<PhotoSize, string> = {
  sm: 'size-10',
  md: 'size-16',
  lg: 'size-24',
  fill: 'size-full',
};

/** Fundos estáveis do avatar sem foto, só com tokens do tema. */
const PALETTE = [
  'bg-field text-paper-raised',
  'bg-field-deep text-paper-raised',
  'bg-sun text-ink',
  'bg-ball text-paper-raised',
  'bg-ink text-paper',
  'bg-ink-soft text-paper-raised',
] as const;

/**
 * Foto do jogador. Sem `photo`, ou se a imagem falhar, mostra as iniciais na
 * mesma caixa — o tamanho nunca muda. Sem `photo` não há requisição.
 */
export function PlayerPhoto({ name, photo, size, className }: Props) {
  // Guarda qual src falhou: trocar de `photo` tenta de novo sem efeito.
  const [failed, setFailed] = useState<string | null>(null);
  const showImg = Boolean(photo) && failed !== photo;

  return (
    <div
      className={cn(
        'relative shrink-0 overflow-hidden [container-type:size]',
        SIZE[size],
        !showImg && PALETTE[colorIndexOf(name, PALETTE.length)],
        className,
      )}
    >
      {showImg ? (
        // eslint-disable-next-line @next/next/no-img-element -- export estático, sem otimizador
        <img
          src={photo}
          alt={name}
          loading="lazy"
          decoding="async"
          onError={() => setFailed(photo ?? null)}
          className="size-full object-cover object-top"
        />
      ) : (
        <span
          role="img"
          aria-label={name}
          className="flex size-full select-none items-center justify-center font-display font-bold leading-none tracking-tight text-[min(42cqw,42cqh)]"
        >
          {initialsOf(name)}
        </span>
      )}
    </div>
  );
}

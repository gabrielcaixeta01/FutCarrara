import React from 'react';
import { cn } from '@/lib/utils';

/** Cruz vermelha de lesionado. Só aviso visual: não muda sorteio nem overall.
    O tamanho segue o `font-size` de quem usa (1em). */
export function InjuryMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      role="img"
      aria-label="Lesionado"
      className={cn('size-[1em] shrink-0 drop-shadow-sm', className)}
    >
      <title>Lesionado</title>
      <path d="M8 1h8v7h7v8h-7v7H8v-7H1V8h7z" fill="#d7141a" />
    </svg>
  );
}

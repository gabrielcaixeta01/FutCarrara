import { cn } from '@/lib/utils';

interface Props {
  overall: number;
  className?: string;
}

/**
 * O número do overall: mono bold, tinta escura. Sem fundo próprio, então
 * funciona tanto sobre o selo da moldura quanto sobre papel creme.
 * O tamanho vem de fora (`className`); no selo da carta, em `cqw`.
 */
export function OverallBadge({ overall, className }: Props) {
  return (
    <span
      className={cn(
        'inline-flex items-center justify-center font-mono text-lg font-bold leading-none tabular-nums text-ink',
        className,
      )}
      aria-label={`Overall ${overall}`}
    >
      {overall}
    </span>
  );
}

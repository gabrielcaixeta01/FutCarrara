import { cn } from '@/lib/utils';
import { overallOf, statsOf, tierOf } from '@/lib/cards';
import { CARD_ASPECT, CARD_FRAME, frameStyle } from '@/lib/cardFrame';
import { OverallBadge } from '@/components/ui/OverallBadge';
import { PlayerPhoto } from '@/components/ui/PlayerPhoto';
import type { CardStats, Player } from '@/types';

interface Props {
  player: Player;
  size?: 'sm' | 'md';
  className?: string;
}

const WIDTH = { sm: 'w-32', md: 'w-56' } as const;

const STAT_LABELS: readonly { key: keyof CardStats; label: string }[] = [
  { key: 'pace', label: 'RIT' },
  { key: 'shot', label: 'CHU' },
  { key: 'pass', label: 'PAS' },
  { key: 'dribble', label: 'DRI' },
  { key: 'defense', label: 'DEF' },
  { key: 'physical', label: 'FIS' },
];

/**
 * A figurinha. Camadas, de baixo pra cima: foto recortada na janela, imagem
 * da moldura (tier sempre derivado do overall), texto (selo, nome, atributos).
 * O texto usa `cqw` (largura da carta), então escala com qualquer tamanho.
 */
export function PlayerCard({ player, size = 'md', className }: Props) {
  const stats = statsOf(player);
  const overall = overallOf(player);
  const tier = tierOf(overall);
  const { window, seal, nameBanner, statCells } = CARD_FRAME;

  return (
    <div
      className={cn(
        'relative shrink-0 [container-type:inline-size]',
        WIDTH[size],
        className,
      )}
      style={{ aspectRatio: `${CARD_ASPECT.width} / ${CARD_ASPECT.height}` }}
    >
      <div className="absolute" style={frameStyle(window)}>
        <PlayerPhoto
          name={player.name}
          photo={player.photo}
          size="fill"
        />
      </div>

      {/* eslint-disable-next-line @next/next/no-img-element -- export estático */}
      <img
        src={`/figurinhas/moldura-${tier}.webp`}
        alt=""
        aria-hidden
        draggable={false}
        className="pointer-events-none absolute inset-0 size-full select-none"
      />

      <div
        className="absolute flex items-center justify-center"
        style={frameStyle(seal)}
      >
        <OverallBadge overall={overall} className="text-[8.5cqw]" />
      </div>

      <div
        className="absolute flex items-center justify-center px-[2cqw]"
        style={frameStyle(nameBanner)}
      >
        <span className="block max-w-full truncate font-display text-[6.2cqw] font-bold leading-none text-ink">
          {player.name}
        </span>
      </div>

      {STAT_LABELS.map(({ key, label }, i) => (
        <div
          key={key}
          className="absolute flex flex-col items-center justify-center gap-[0.8cqw] text-ink"
          style={frameStyle(statCells[i])}
        >
          <span className="text-[2.6cqw] font-semibold leading-none opacity-70">
            {label}
          </span>
          <span className="font-mono text-[5.4cqw] font-bold leading-none tabular-nums">
            {stats[key]}
          </span>
        </div>
      ))}
    </div>
  );
}

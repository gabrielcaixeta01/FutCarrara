import React, { type CSSProperties } from 'react';
import type { Player } from '@/types';
import { overallOf, statsOf, tierOf } from '@/lib/cards';
import { CARD_FRAME } from '@/lib/cardFrame';
import { cn } from '@/lib/utils';
import { OverallBadge } from '@/components/ui/OverallBadge';
import { PlayerPhoto } from '@/components/ui/PlayerPhoto';

export type PlayerCardSide = 'front' | 'back';

interface PlayerCardProps {
  player: Player;
  size?: 'sm' | 'md';
  side?: PlayerCardSide;
}

const STAT_LABELS = ['RIT', 'CHU', 'PAS', 'DRI', 'DEF', 'FIS'] as const;
const STAT_KEYS = [
  'pace',
  'shot',
  'pass',
  'dribble',
  'defense',
  'physical',
] as const;

function areaStyle({ x, y, w, h }: { x: number; y: number; w: number; h: number }) {
  return {
    left: `${x * 100}%`,
    top: `${y * 100}%`,
    width: `${w * 100}%`,
    height: `${h * 100}%`,
  } satisfies CSSProperties;
}

export function PlayerCard({
  player,
  size = 'md',
  side = 'front',
}: PlayerCardProps) {
  const overall = overallOf(player);

  return (
    <article
      className={cn(
        'relative isolate aspect-[847/1184] overflow-hidden',
        size === 'sm' ? 'w-36' : 'w-56',
      )}
      style={{ containerType: 'inline-size' }}
      aria-label={
        side === 'front'
          ? `Carta de ${player.name}`
          : `Verso da carta de ${player.name}`
      }
    >
      {side === 'back' ? (
        <img
          src="/figurinhas/verso-carta.webp"
          alt={`Verso da carta de ${player.name}`}
          loading="lazy"
          decoding="async"
          className="absolute inset-0 size-full"
        />
      ) : (
        <>
          <PlayerPhoto
            name={player.name}
            photo={player.photo}
            size="lg"
            className="absolute z-0 size-full rounded-none bg-paper-soft"
          />
          <img
            src={`/figurinhas/moldura-${tierOf(overall)}.webp`}
            alt=""
            aria-hidden="true"
            loading="lazy"
            decoding="async"
            className="pointer-events-none absolute inset-0 z-10 size-full"
          />

          <div
            className="absolute z-20 flex items-center justify-center text-[6cqw]"
            style={areaStyle(CARD_FRAME.seal)}
          >
            <OverallBadge overall={overall} className="leading-none" />
          </div>

          <p
            className="absolute z-20 flex items-center justify-center overflow-hidden whitespace-nowrap px-[1cqw] text-center font-display text-[5cqw] font-bold uppercase leading-none text-[#1b1a17]"
            style={areaStyle(CARD_FRAME.nameBanner)}
          >
            {player.name}
          </p>

          {STAT_KEYS.map((key, index) => {
            const cell = CARD_FRAME.statCells[index];
            if (!cell) return null;

            return (
              <div
                key={key}
                className="absolute z-20 flex flex-col items-center justify-center gap-[0.3cqw] overflow-hidden text-[#1b1a17]"
                style={areaStyle(cell)}
              >
                <span className="font-mono text-[2.4cqw] font-bold leading-none">
                  {STAT_LABELS[index]}
                </span>
                <span className="font-mono text-[4.2cqw] font-bold leading-none">
                  {statsOf(player)[key]}
                </span>
              </div>
            );
          })}
        </>
      )}
    </article>
  );
}

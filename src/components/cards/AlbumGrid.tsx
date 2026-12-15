'use client';

import { useState } from 'react';
import type { Player } from '@/types';
import { cn, normalizeText } from '@/lib/utils';
import { CardViewer } from '@/components/cards/CardViewer';
import { PlayerCard } from '@/components/cards/PlayerCard';
import { SearchField } from '@/components/ui/SearchField';

interface Props {
  /** Já na ordem do álbum. */
  players: readonly Player[];
}

/** Grade do álbum com busca; tocar numa carta abre ela grande. */
export function AlbumGrid({ players }: Props) {
  const [query, setQuery] = useState('');
  const [openId, setOpenId] = useState<string | null>(null);
  const q = normalizeText(query.trim());
  const visible = q
    ? players.filter((p) => normalizeText(p.name).includes(q))
    : players;

  return (
    <>
      <div className="mt-4">
        <SearchField value={query} onChange={setQuery} />
      </div>

      {visible.length === 0 ? (
        <p className="py-12 text-center text-sm text-ink-soft/75">
          Ninguém com “{query.trim()}” no álbum.
        </p>
      ) : (
        <section className="mt-4 grid grid-cols-2 gap-3">
          {visible.map((player) => (
            <button
              key={player.id}
              type="button"
              aria-label={`Ver carta de ${player.name}`}
              onClick={() => setOpenId(player.id)}
              className={cn(
                'rounded-lg transition-transform active:scale-[0.97] focus:outline-none focus-visible:ring-2 focus-visible:ring-field [&>article]:w-full',
                !player.active && 'opacity-50',
              )}
            >
              <PlayerCard player={player} />
            </button>
          ))}
        </section>
      )}

      <CardViewer players={visible} openId={openId} onChange={setOpenId} />
    </>
  );
}

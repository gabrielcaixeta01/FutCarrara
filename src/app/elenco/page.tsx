'use client';

import { useMemo, useState } from 'react';
import { Users } from 'lucide-react';
import type { Player } from '@/types';
import { ROSTER } from '@/lib/roster';
import { normalizeText } from '@/lib/utils';
import { TIER_LABEL, TIERS_DESC, overallOf, tierOf } from '@/lib/cards';
import { CardViewer } from '@/components/cards/CardViewer';
import { PlayerRow } from '@/components/elenco/PlayerRow';
import { LevelGroupHeader } from '@/components/ui/LevelGroupHeader';
import { SearchField } from '@/components/ui/SearchField';

/** Overall maior primeiro; empate por nome. */
const byOverallThenName = (a: Player, b: Player) =>
  overallOf(b) - overallOf(a) || a.name.localeCompare(b.name, 'pt-BR');

export default function ElencoPage() {
  // Lista estática do código: não carrega, não muda, não vem de storage.
  const players = ROSTER;

  const [query, setQuery] = useState('');

  const [openId, setOpenId] = useState<string | null>(null);

  const searching = query.trim() !== '';

  const filtered = useMemo(() => {
    const q = normalizeText(query);
    return q
      ? players.filter((p) => normalizeText(p.name).includes(q))
      : players;
  }, [players, query]);

  // Um grupo por moldura (ouro superior → bronze), cada um do maior overall
  // pro menor: como a moldura sai do overall, nunca um menor fica acima de um
  // maior. Aposentados não têm aba nem filtro: só uma seção no fim.
  const groups = useMemo(
    () =>
      TIERS_DESC.map((tier) => ({
        tier,
        players: filtered
          .filter((p) => p.active && tierOf(overallOf(p)) === tier)
          .sort(byOverallThenName),
      })).filter((g) => g.players.length > 0),
    [filtered],
  );
  const retired = useMemo(
    () => filtered.filter((p) => !p.active).sort(byOverallThenName),
    [filtered],
  );

  // Ordem em que as linhas aparecem: é por ela que as setas da carta andam.
  const shown = useMemo(
    () => [...groups.flatMap((g) => g.players), ...retired],
    [groups, retired],
  );

  return (
    <main className="mx-auto min-h-dvh max-w-md pb-6">
      <header className="sticky top-0 z-20 space-y-4 border-b border-line/70 bg-paper/85 px-4 pb-4 pt-6 backdrop-blur-xl">
        <div className="flex items-end justify-between gap-3">
          <h1 className="font-display text-4xl uppercase leading-none tracking-tight text-ink">
            Elenco
          </h1>
          {players.length > 0 && (
            <span className="rounded-full border border-line bg-paper-soft px-3 py-1 text-xs font-medium text-ink-soft">
              {players.length}
            </span>
          )}
        </div>

        <SearchField value={query} onChange={setQuery} />
      </header>

      <div className="px-4 pt-4">
        {players.length === 0 ? (
          <div className="flex flex-col items-center gap-4 rounded-2xl border border-dashed border-line px-6 py-12 text-center">
            <Users className="size-10 text-ink-soft/50" />
            <div className="space-y-1">
              <p className="font-medium text-ink">Elenco vazio</p>
              <p className="text-sm text-ink-soft/75">
                Cadastre jogadores pelo código e volte aqui para visualizar.
              </p>
            </div>
          </div>
        ) : filtered.length === 0 ? (
          <p className="py-12 text-center text-sm text-ink-soft/75">
            {searching
              ? `Ninguém com “${query.trim()}”.`
              : 'Nenhum jogador encontrado.'}
          </p>
        ) : (
          <div className="space-y-5">
            {groups.map((g) => (
              <div key={g.tier} className="space-y-2">
                <LevelGroupHeader
                  label={TIER_LABEL[g.tier]}
                  count={g.players.length}
                />
                <ul className="divide-y divide-line/60 overflow-hidden rounded-2xl border border-line bg-paper-soft">
                  {g.players.map((p) => (
                    <PlayerRow key={p.id} player={p} onOpen={setOpenId} />
                  ))}
                </ul>
              </div>
            ))}
            {retired.length > 0 && (
              <div className="space-y-2">
                <LevelGroupHeader label="Aposentados" count={retired.length} />
                <ul className="divide-y divide-line/60 overflow-hidden rounded-2xl border border-line bg-paper-soft">
                  {retired.map((p) => (
                    <PlayerRow key={p.id} player={p} onOpen={setOpenId} />
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </div>

      <CardViewer players={shown} openId={openId} onChange={setOpenId} />
    </main>
  );
}

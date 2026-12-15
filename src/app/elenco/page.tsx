'use client';

import { useMemo, useState } from 'react';
import { Users } from 'lucide-react';
import type { Player } from '@/types';
import { ROSTER } from '@/lib/roster';
import { normalizeText } from '@/lib/utils';
import { LEVELS_DESC, levelName, levelOf, type Level } from '@/lib/levels';
import { CardViewer } from '@/components/cards/CardViewer';
import { PlayerRow } from '@/components/elenco/PlayerRow';
import { Filters, type StatusFilter } from '@/components/elenco/Filters';
import { LevelGroupHeader } from '@/components/ui/LevelGroupHeader';
import { SearchField } from '@/components/ui/SearchField';

/** Ativos primeiro, depois alfabético. */
const byActiveThenName = (a: Player, b: Player) =>
  Number(b.active) - Number(a.active) || a.name.localeCompare(b.name, 'pt-BR');

/** Dentro do grupo: ativos primeiro, skill desc, depois nome. */
const byActiveThenSkillThenName = (a: Player, b: Player) =>
  Number(b.active) - Number(a.active) ||
  b.skill - a.skill ||
  a.name.localeCompare(b.name, 'pt-BR');

export default function ElencoPage() {
  // Lista estática do código: não carrega, não muda, não vem de storage.
  const players = ROSTER;

  const [query, setQuery] = useState('');
  const [levels, setLevels] = useState<Set<Level>>(new Set());
  const [status, setStatus] = useState<StatusFilter>('active');

  const [openId, setOpenId] = useState<string | null>(null);

  const activeCount = players.filter((p) => p.active).length;
  const searching = query.trim() !== '';

  // Nome + status (sem nível): base para a contagem dos chips.
  const base = useMemo(() => {
    const q = normalizeText(query);
    return players.filter((p) => {
      const okName = q ? normalizeText(p.name).includes(q) : true;
      const okStatus = status === 'active' ? p.active : !p.active;
      return okName && okStatus;
    });
  }, [players, query, status]);

  // Conta por nível base (4.0 e 4.5 caem juntos em "Craque").
  const levelCounts = useMemo(() => {
    const counts: Record<Level, number> = { 0: 0, 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    for (const p of base) counts[levelOf(p.skill)]++;
    return counts;
  }, [base]);

  const filtered = useMemo(
    () => (levels.size ? base.filter((p) => levels.has(levelOf(p.skill))) : base),
    [base, levels],
  );

  const flat = useMemo(() => [...filtered].sort(byActiveThenName), [filtered]);

  // Seis grupos por nível base; dentro, skill desc depois nome.
  const groups = useMemo(
    () =>
      LEVELS_DESC.map((level) => ({
        level,
        players: filtered
          .filter((p) => levelOf(p.skill) === level)
          .sort(byActiveThenSkillThenName),
      })).filter((g) => g.players.length > 0),
    [filtered],
  );

  // Ordem em que as linhas aparecem: é por ela que as setas da carta andam.
  const shown = searching ? flat : groups.flatMap((g) => g.players);

  function toggleLevel(level: Level) {
    setLevels((prev) => {
      const next = new Set(prev);
      if (next.has(level)) next.delete(level);
      else next.add(level);
      return next;
    });
  }

  return (
    <main className="mx-auto min-h-dvh max-w-md pb-6">
      <header className="sticky top-0 z-20 space-y-4 border-b border-line/70 bg-paper/85 px-4 pb-4 pt-6 backdrop-blur-xl">
        <div className="flex items-end justify-between gap-3">
          <h1 className="font-display text-4xl uppercase leading-none tracking-tight text-ink">
            Elenco
          </h1>
          {players.length > 0 && (
            <span className="rounded-full border border-line bg-paper-soft px-3 py-1 text-xs font-medium text-ink-soft">
              <span className="font-bold text-field">{activeCount}</span> de{' '}
              {players.length}
            </span>
          )}
        </div>

        <SearchField value={query} onChange={setQuery} />
      </header>

      {players.length > 0 && (
        <div className="px-4 pt-4">
          <Filters
            levelCounts={levelCounts}
            selectedLevels={levels}
            onToggleLevel={toggleLevel}
            status={status}
            onStatus={setStatus}
          />
        </div>
      )}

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
              ? `Ninguém com “${query.trim()}” nesses filtros.`
              : 'Nenhum jogador com esses filtros.'}
          </p>
        ) : searching ? (
          <ul className="divide-y divide-line/60 overflow-hidden rounded-2xl border border-line bg-paper-soft">
            {flat.map((p) => (
              <PlayerRow
                key={p.id}
                player={p}
                showLevelName
                onOpen={setOpenId}
              />
            ))}
          </ul>
        ) : (
          <div className="space-y-5">
            {groups.map((g) => (
              <div key={g.level} className="space-y-2">
                <LevelGroupHeader
                  label={levelName(g.level)}
                  count={g.players.length}
                />
                <ul className="divide-y divide-line/60 overflow-hidden rounded-2xl border border-line bg-paper-soft">
                  {g.players.map((p) => (
                    <PlayerRow key={p.id} player={p} onOpen={setOpenId} />
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}
      </div>

      <CardViewer players={shown} openId={openId} onChange={setOpenId} />
    </main>
  );
}

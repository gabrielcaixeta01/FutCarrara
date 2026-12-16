'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import type { DrawRules, Format, Player, Skill } from '@/types';
import { ROSTER } from '@/lib/roster';
import { drawTeams, validateRules, validFormats } from '@/lib/balance';
import { loadSelection, saveLastResult, saveSelection } from '@/lib/storage';
import { normalizeText, uid } from '@/lib/utils';
import { TIER_LABEL, TIERS_DESC, overallOf, tierOf } from '@/lib/cards';
import { PlayerTile } from '@/components/sorteio/PlayerTile';
import { LevelGroupHeader } from '@/components/ui/LevelGroupHeader';
import { SearchField } from '@/components/ui/SearchField';
import { SorteioTools } from '@/components/sorteio/SorteioTools';
import { GuestCard } from '@/components/sorteio/GuestCard';
import { flatStats, skillForOverall, START_OVERALL } from '@/lib/skillSlider';
import { SortearFooter } from '@/components/sorteio/SortearFooter';

const NO_RULES: DrawRules = { together: [], apart: [] };

export default function SorteioPage() {
  const router = useRouter();

  const [query, setQuery] = useState('');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [guests, setGuests] = useState<Player[]>([]);
  const [rules, setRules] = useState<DrawRules>(NO_RULES);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    // Não apague o último resultado aqui. A nav de baixo tem "Sorteio" e
    // "Times" lado a lado: passar por esta tela pra conferir a seleção não pode
    // destruir os times que já foram pro grupo do WhatsApp. Quem substitui o
    // resultado é o próprio sorteio, via saveLastResult() em runDraw().
    //
    // Recupera a seleção da sessão: um reload acidental (troca de app no
    // celular) não apaga os toques. Morre quando o app fecha.
    const stored = loadSelection();
    if (stored) {
      setSelectedIds(stored.selectedIds);
      setGuests(stored.guests);
      if (stored.rules) setRules(stored.rules);
    }
    setHydrated(true);
  }, []);

  // Só salva depois de hidratar, senão o estado inicial vazio atropela o salvo.
  useEffect(() => {
    if (!hydrated) return;
    saveSelection({ selectedIds, guests, rules });
  }, [hydrated, selectedIds, guests, rules]);

  const activePlayers = useMemo(() => ROSTER.filter((p) => p.active), []);
  const activeById = useMemo(
    () => new Map(activePlayers.map((p) => [p.id, p])),
    [activePlayers],
  );

  // Só ids ainda ativos entram na seleção efetiva.
  const selectedElenco = useMemo(
    () =>
      selectedIds
        .map((id) => activeById.get(id))
        .filter((p): p is Player => p !== undefined),
    [selectedIds, activeById],
  );

  // Visitantes contam como selecionados enquanto existirem.
  const pool = useMemo(
    () => [...selectedElenco, ...guests],
    [selectedElenco, guests],
  );
  const count = pool.length;

  const selectedSet = useMemo(
    () => new Set(selectedElenco.map((p) => p.id)),
    [selectedElenco],
  );

  const searching = query.trim() !== '';

  // Busca ativa: lista achatada (sem headers). Ordena por nome.
  const visible = useMemo(() => {
    const q = normalizeText(query);
    return activePlayers
      .filter((p) => (q ? normalizeText(p.name).includes(q) : true))
      .sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'));
  }, [activePlayers, query]);

  // Sem busca: agrupa por moldura (ouro superior → bronze inferior), a mesma
  // régua do /elenco, e dentro de cada uma do maior overall pro menor. Grupos
  // vazios somem.
  const groups = useMemo(
    () =>
      TIERS_DESC.map((tier) => ({
        tier,
        players: activePlayers
          .filter((p) => tierOf(overallOf(p)) === tier)
          .sort(
            (a, b) =>
              overallOf(b) - overallOf(a) ||
              a.name.localeCompare(b.name, 'pt-BR'),
          ),
      })).filter((g) => g.players.length > 0),
    [activePlayers],
  );

  // Todos os arranjos que dividem o total sem deixar ninguém de fora. Times
  // podem ficar desiguais em um jogador (17 → 6-6-5); quem escolhe é o admin.
  const formats = useMemo(() => validFormats(count), [count]);

  // As regras são checadas contra o arranjo principal (o do CTA grande).
  const rulesError = useMemo(
    () => (formats[0] ? validateRules(pool, formats[0].sizes, rules) : null),
    [pool, formats, rules],
  );

  function toggle(id: string) {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  }

  function toggleGroup(groupPlayers: Player[], allSelected: boolean) {
    const ids = groupPlayers.map((p) => p.id);
    setSelectedIds((prev) => {
      if (allSelected) {
        const drop = new Set(ids);
        return prev.filter((x) => !drop.has(x));
      }
      const have = new Set(prev);
      return [...prev, ...ids.filter((id) => !have.has(id))];
    });
  }

  function addGuest(
    name: string,
    skill: Skill = skillForOverall(START_OVERALL),
    overall: number = START_OVERALL,
  ) {
    const guest: Player = {
      id: uid(),
      name,
      skill,
      stats: flatStats(overall),
      active: true,
      guest: true,
    };
    setGuests((prev) => [...prev, guest]);
  }

  function setGuestOverall(id: string, overall: number) {
    const patch = {
      skill: skillForOverall(overall),
      stats: flatStats(overall),
    };
    setGuests((prev) =>
      prev.map((g) => (g.id === id ? { ...g, ...patch } : g)),
    );
  }

  function removeGuest(id: string) {
    setGuests((prev) => prev.filter((g) => g.id !== id));
  }

  function runDraw(format: Format) {
    // count === soma(sizes) garantido: validFormats só devolve arranjo exato.
    const seed = Date.now();
    const result = drawTeams(pool, format.sizes, seed, undefined, rules);
    saveLastResult(result);
    router.push('/resultado');
  }

  return (
    // pb-60: o rodapé de status agora é sempre fixo — o conteúdo precisa
    // de folga pra ele + a navegação. O contador vive só lá embaixo.
    <main className="mx-auto min-h-dvh max-w-md pb-44">
      <header className="sticky top-0 z-20 space-y-4 border-b border-line/70 bg-paper/85 px-4 pb-4 pt-6 backdrop-blur-xl">
        <h1 className="font-display text-4xl uppercase leading-none tracking-tight text-ink">
          Sorteio
        </h1>

        <SearchField value={query} onChange={setQuery} />
      </header>

      <div className="space-y-4 px-4 pt-4">
        <SorteioTools
          roster={ROSTER}
          players={pool}
          sizes={formats[0]?.sizes ?? null}
          rules={rules}
          onRules={setRules}
          onApplyList={setSelectedIds}
          onAddGuest={addGuest}
        />

        {guests.length > 0 && (
          <ul className="space-y-2">
            {guests.map((g) => (
              <li key={g.id}>
                <GuestCard
                  guest={g}
                  onOverall={(overall) => setGuestOverall(g.id, overall)}
                  onRemove={() => removeGuest(g.id)}
                />
              </li>
            ))}
          </ul>
        )}

        {activePlayers.length === 0 ? (
          <div className="flex flex-col items-center gap-2 rounded-2xl border border-dashed border-line px-6 py-10 text-center">
            <p className="font-medium text-ink">
              Nenhum jogador ativo no elenco
            </p>
            <p className="text-sm text-ink-soft/75">
              Adicione visitantes acima ou{' '}
              <Link href="/elenco" className="text-field underline">
                ative jogadores no elenco
              </Link>
              .
            </p>
          </div>
        ) : searching ? (
          visible.length === 0 ? (
            <p className="py-12 text-center text-sm text-ink-soft/75">
              Ninguém com “{query.trim()}” no elenco ativo.
            </p>
          ) : (
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {visible.map((p) => (
                <PlayerTile
                  key={p.id}
                  name={p.name}
                  photo={p.photo}
                  selected={selectedSet.has(p.id)}
                  onToggle={() => toggle(p.id)}
                />
              ))}
            </div>
          )
        ) : (
          <div className="space-y-5">
            {groups.map((g) => {
              const selInGroup = g.players.filter((p) =>
                selectedSet.has(p.id),
              ).length;
              const state =
                selInGroup === 0
                  ? 'none'
                  : selInGroup === g.players.length
                    ? 'all'
                    : 'partial';
              return (
                <div key={g.tier} className="space-y-2">
                  <LevelGroupHeader
                    label={TIER_LABEL[g.tier]}
                    count={g.players.length}
                    selection={{
                      state,
                      onToggleAll: () => toggleGroup(g.players, state === 'all'),
                      selectedCount: selInGroup,
                    }}
                  />
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                    {g.players.map((p) => (
                      <PlayerTile
                        key={p.id}
                        name={p.name}
                        photo={p.photo}
                        selected={selectedSet.has(p.id)}
                        onToggle={() => toggle(p.id)}
                      />
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <SortearFooter
        count={count}
        formats={formats}
        error={rulesError}
        onPick={runDraw}
        onClear={() => {
          setSelectedIds([]);
          setGuests([]);
          setRules(NO_RULES);
        }}
      />
    </main>
  );
}

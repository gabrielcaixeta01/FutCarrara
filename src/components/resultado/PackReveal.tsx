'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { DrawResult } from '@/types';
import { revealOrder } from '@/lib/reveal';
import { markRevealSeen } from '@/lib/storage';
import { teamSelecoes } from '@/lib/teams';
import { cn } from '@/lib/utils';
import { PlayerCard } from '@/components/cards/PlayerCard';
import { selecaoColor } from './teamColors';

interface Props {
  result: DrawResult;
  onDone: () => void;
}

type Phase = 'pack' | 'tear' | 'cards';

// Linha do tempo. Cada time tem o seu pacote e ele espera o toque: nada rasga
// sozinho. O orçamento abaixo só conta o que é automático.
// Pausa entre o último jogador de um time e o pacote do próximo.
const TEAM_HOLD_MS = 500;
// Do rasgo até o quadro dos times: o topo sobe (~300ms) e o corpo some (~440ms).
const TEAR_MS = 450;
// Depois da última carta: dá tempo dela assentar antes de ir pro resultado.
const HOLD_MS = 800;
const CARD_INTERVAL_MS = 350;
// Teto da revelação inteira, mesmo com 28 jogadores: o intervalo encolhe.
// Meio segundo de folga sob os 10s pro atraso dos timers no celular.
const BUDGET_MS = 9_500;

/** Intervalo entre cartas: 350ms, ou menos se não couber no orçamento. */
function cardInterval(count: number, teams: number): number {
  if (count === 0) return CARD_INTERVAL_MS;
  const room =
    BUDGET_MS -
    teams * TEAR_MS -
    Math.max(0, teams - 1) * TEAM_HOLD_MS -
    HOLD_MS;
  return Math.min(CARD_INTERVAL_MS, Math.floor(room / count));
}

/**
 * Revelação do sorteio em "pacotinho". Só apresentação: o resultado já está
 * pronto e salvo; aqui só se decide a ordem em que as cartas caem nos times, e
 * ela sai da seed do sorteio (`revealOrder`). Pular, terminar ou recarregar no
 * meio levam ao mesmo resultado.
 */
export function PackReveal({ result, onDone }: Props) {
  const [phase, setPhase] = useState<Phase>('pack');
  const [shown, setShown] = useState(0);

  const order = useMemo(() => revealOrder(result), [result]);
  const step = cardInterval(order.length, result.teams.length);

  // Times na ordem em que são revelados, e quantas cartas (acumuladas) cada
  // um fecha: o time `teamPos` termina quando `shown` chega em `endsAt[teamPos]`.
  const [teamPos, setTeamPos] = useState(0);
  const { teamSeq, endsAt } = useMemo(() => {
    const seq: number[] = [];
    const ends: number[] = [];
    order.forEach(({ team }, i) => {
      if (seq[seq.length - 1] !== team) seq.push(team);
      ends[seq.length - 1] = i + 1;
    });
    return { teamSeq: seq, endsAt: ends };
  }, [order]);
  const selecoes = teamSelecoes(result.seed, result.teams.length);
  // Com até 2 times sobra altura: 4 colunas (duas linhas por time) deixam a
  // carta legível. Com 3+ volta a ser uma linha por time, senão não cabe.
  const teamSize = Math.max(1, ...result.teams.map((t) => t.players.length));
  const cols = result.teams.length <= 2 ? Math.min(4, teamSize) : teamSize;

  // Posição "time:slot" → índice na ordem de revelação.
  const revealIndex = useMemo(() => {
    const m = new Map<string, number>();
    order.forEach(({ team, slot }, i) => m.set(`${team}:${slot}`, i));
    return m;
  }, [order]);

  // O pai passa uma função nova a cada render; a ref evita reiniciar os timers.
  const onDoneRef = useRef(onDone);
  useEffect(() => {
    onDoneRef.current = onDone;
  }, [onDone]);

  const doneRef = useRef(false);
  const finish = useCallback(() => {
    if (doneRef.current) return;
    doneRef.current = true;
    markRevealSeen(result.seed);
    onDoneRef.current();
  }, [result.seed]);

  // Marca já na abertura: recarregar no meio cai direto no resultado.
  // Com "reduzir movimento" não há pacotinho (o pai nem chega a montar isto,
  // mas o componente se protege sozinho).
  useEffect(() => {
    markRevealSeen(result.seed);
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) finish();
  }, [result.seed, finish]);

  useEffect(() => {
    let id: number;
    if (phase === 'pack') {
      return;
    } else if (phase === 'tear') {
      id = window.setTimeout(() => setPhase('cards'), TEAR_MS);
    } else if (shown < (endsAt[teamPos] ?? order.length)) {
      id = window.setTimeout(() => setShown((s) => s + 1), step);
    } else if (teamPos < teamSeq.length - 1) {
      // Time completo: pausa curta e vem o pacote do próximo.
      id = window.setTimeout(() => {
        setTeamPos((t) => t + 1);
        setPhase('pack');
      }, TEAM_HOLD_MS);
    } else {
      id = window.setTimeout(finish, HOLD_MS);
    }
    return () => window.clearTimeout(id);
  }, [
    phase,
    shown,
    teamPos,
    endsAt,
    teamSeq.length,
    order.length,
    step,
    finish,
  ]);

  const packTeam = teamSeq[teamPos] ?? 0;

  // Tela baixa: garante que o time que está recebendo cartas está à vista.
  const teamRefs = useRef<(HTMLDivElement | null)[]>([]);
  useEffect(() => {
    if (phase !== 'cards') return;
    teamRefs.current[packTeam]?.scrollIntoView({ block: 'nearest' });
  }, [phase, packTeam, shown]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Revelação do sorteio"
      // z-70: acima da splash (z-60). Num carregamento completo da página a
      // splash subiria por cima e o pacote rasgaria escondido; o pacote já é a
      // abertura, então ele assume a tela.
      className="fixed inset-0 z-70 flex flex-col overflow-hidden bg-paper motion-reduce:hidden"
    >
      {/* z-10: o topo do pacote voa por aqui no rasgo; "Pular" fica por cima. */}
      <div className="relative z-10 mx-auto flex w-full max-w-md items-center justify-between gap-3 px-4 pb-2 pt-[max(1.25rem,env(safe-area-inset-top))]">
        <p className="font-display text-xl uppercase leading-none tracking-tight text-ink">
          {phase === 'cards'
            ? 'Os times'
            : teamSeq.length > 1
              ? `Pacotinho ${teamPos + 1} de ${teamSeq.length}`
              : 'Pacotinho'}
        </p>
        <button
          type="button"
          onClick={finish}
          className="h-10 rounded-full border border-line bg-paper-raised px-4 text-sm font-semibold text-ink transition-colors hover:bg-paper-soft focus:outline-none focus-visible:ring-2 focus-visible:ring-field"
        >
          Pular
        </button>
      </div>

      {/* O quadro existe desde o começo (invisível) pra as imagens das cartas
          já irem carregando enquanto o pacote está na tela. */}
      <div
        aria-hidden={phase !== 'cards'}
        className={cn(
          'mx-auto w-full max-w-md flex-1 space-y-3 overflow-y-auto px-4 pb-6 pt-2 transition-opacity duration-300',
          phase === 'cards' ? 'opacity-100' : 'opacity-0',
        )}
      >
        {result.teams.map((team, t) => {
          const selecao = selecoes[t]!;
          const color = selecaoColor(selecao.name);
          return (
            <div
              key={t}
              ref={(el) => {
                teamRefs.current[t] = el;
              }}
              className={cn(
                'rounded-2xl border bg-paper-soft p-2.5',
                color.border,
              )}
            >
              <p className="mb-2 flex items-center gap-2 px-1">
                <span className="text-lg leading-none" aria-hidden>
                  {selecao.flag}
                </span>
                <span
                  className={cn(
                    'truncate font-display text-base uppercase tracking-wide',
                    color.text,
                  )}
                >
                  {selecao.name}
                </span>
              </p>
              <div
                className="grid gap-1.5"
                style={{
                  gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
                }}
              >
                {team.players.map((player, slot) => {
                  const revealed =
                    (revealIndex.get(`${t}:${slot}`) ?? Infinity) < shown;
                  return (
                    <div
                      key={player.id}
                      className="flex min-w-0 flex-col gap-1"
                    >
                      <div className="relative aspect-847/1184 rounded-[8%] border border-dashed border-line">
                        <div
                          className={cn(
                            'absolute inset-0',
                            revealed ? 'pack-card-drop' : 'opacity-0',
                          )}
                        >
                          <div className="pack-card">
                            <div className="pack-card__face [&>article]:w-full">
                              <PlayerCard player={player} size="sm" />
                            </div>
                            <div
                              aria-hidden
                              className="pack-card__face pack-card__back [&>article]:w-full"
                            >
                              <PlayerCard
                                player={player}
                                size="sm"
                                side="back"
                              />
                            </div>
                          </div>
                        </div>
                      </div>
                      <span className="truncate text-center text-[10px] font-semibold leading-tight text-ink">
                        {revealed ? player.name : ' '}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {phase !== 'cards' && (
        <div
          className={cn(
            'absolute inset-0 top-16 grid place-items-center px-6 pb-10',
            phase !== 'pack' && 'pointer-events-none',
          )}
        >
          <button
            type="button"
            onClick={() => setPhase('tear')}
            disabled={phase !== 'pack'}
            aria-label="Abrir o pacotinho"
            key={teamPos}
            className="pack-in relative aspect-659/1095 h-[min(62dvh,34rem)] focus:outline-none"
          >
            {/* As três artes têm o mesmo canvas (659×1095): empilhadas, casam
                sem ajuste. O topo e o corpo já carregam escondidos, pro rasgo
                não piscar. O balanço fica num invólucro à parte pra não
                brigar com a entrada (pack-in) do botão. */}
            <span
              className={cn(
                'absolute inset-0 block',
                phase === 'pack' && 'pack-wiggle',
              )}
            >
              {/* eslint-disable-next-line @next/next/no-img-element -- export estático, sem otimizador */}
              <img
                src="/figurinhas/pacote-fechado.webp"
                alt=""
                className={cn(
                  'absolute inset-0 size-full',
                  phase !== 'pack' && 'opacity-0',
                )}
              />
              {/* eslint-disable-next-line @next/next/no-img-element -- export estático, sem otimizador */}
              <img
                src="/figurinhas/pacote-aberto-corpo.webp"
                alt=""
                className={cn(
                  'absolute inset-0 size-full',
                  phase === 'pack' ? 'opacity-0' : 'pack-tear-body',
                )}
              />
              {/* eslint-disable-next-line @next/next/no-img-element -- export estático, sem otimizador */}
              <img
                src="/figurinhas/pacote-aberto-topo.webp"
                alt=""
                className={cn(
                  'absolute inset-0 size-full',
                  phase === 'pack' ? 'opacity-0' : 'pack-tear-top',
                )}
              />
            </span>
          </button>
          <p
            aria-hidden="true"
            className={cn(
              'pack-hint pointer-events-none absolute inset-x-0 bottom-4 text-center font-display text-lg uppercase tracking-tight text-ink-soft',
              phase !== 'pack' && 'opacity-0',
            )}
          >
            {selecoes[packTeam]
              ? `${selecoes[packTeam].flag} ${selecoes[packTeam].name} · toque para rasgar`
              : 'Toque para rasgar'}
          </p>
        </div>
      )}
    </div>
  );
}

'use client';

import {
  type CSSProperties,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import type { DrawResult } from '@/types';
import { matchup, revealOrder } from '@/lib/reveal';
import { markRevealSeen } from '@/lib/storage';
import { teamClubs } from '@/lib/teams';
import { cn } from '@/lib/utils';
import { PlayerCard } from '@/components/cards/PlayerCard';
import { Matchup } from './Matchup';
import { clubColor } from './teamColors';

interface Props {
  result: DrawResult;
  onDone: () => void;
}

// 'star': a última carta do time, grande no centro. 'fly': ela indo pro lugar.
type Phase = 'pack' | 'tear' | 'cards' | 'star' | 'fly' | 'versus';

/** Para onde a carta em destaque voa, relativo a onde ela está. */
interface Flight {
  x: number;
  y: number;
  scale: number;
}

// Linha do tempo. Cada time tem o seu pacote e ele espera o toque: nada rasga
// sozinho. O orçamento abaixo só conta o que é automático.
// Pausa entre o último jogador de um time e o pacote do próximo. Cobre a queda
// e o giro da última carta (~760ms, ver globals.css).
const TEAM_HOLD_MS = 900;
// Do rasgo até o quadro dos times: o topo sobe (~300ms) e o corpo some (~440ms).
const TEAR_MS = 450;
// Depois da última carta: dá tempo dela assentar antes de ir pro resultado.
const HOLD_MS = 1_100;
const CARD_INTERVAL_MS = 350;
// Destaque: entra, segura o verso, vira e fica à mostra (ver .pack-star no
// globals.css); depois voa pro lugar.
const STAR_MS = 1_900;
const FLY_MS = 420;
// Teto das cartas comuns, mesmo com 28 jogadores: o intervalo encolhe. Os
// destaques (um por time) ficam por fora, senão as outras cartas atropelariam.
const BUDGET_MS = 9_500;

/** Variáveis do voo, lidas pelo keyframe `pack-card-out` (globals.css). */
function flightVars(
  origin: { x: number; y: number } | undefined,
): CSSProperties | undefined {
  if (!origin) return undefined;
  return {
    '--from-x': `${origin.x}px`,
    '--from-y': `${origin.y}px`,
  } as CSSProperties;
}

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
  const clubs = teamClubs(result.seed, result.teams.length);
  const match = matchup(result);
  const hasMatch = match !== null;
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

  // A última carta de cada time, escolhida pela ordem embaralhada, é o destaque.
  const starIndexes = useMemo(
    () => new Set(endsAt.map((end) => end - 1)),
    [endsAt],
  );
  const [flight, setFlight] = useState<Flight | null>(null);
  const starRef = useRef<HTMLDivElement | null>(null);
  const slotRefs = useRef(new Map<string, HTMLDivElement>());
  const teamRefs = useRef<(HTMLDivElement | null)[]>([]);
  // Boca do pacote rasgado, no pé da tela: de onde as cartas saem. `origins`
  // guarda, por posição, o deslocamento do slot até lá.
  const mouthRef = useRef<HTMLSpanElement | null>(null);
  const [origins, setOrigins] = useState<
    Record<string, { x: number; y: number }>
  >({});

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
    if (phase === 'pack' || phase === 'versus') {
      return;
    } else if (phase === 'tear') {
      id = window.setTimeout(() => {
        // Rola antes de medir: o voo é relativo ao slot já no lugar.
        const team = teamSeq[teamPos] ?? 0;
        teamRefs.current[team]?.scrollIntoView({ block: 'nearest' });
        const mouth = mouthRef.current?.getBoundingClientRect();
        if (mouth) {
          const measured: Record<string, { x: number; y: number }> = {};
          slotRefs.current.forEach((el, key) => {
            const slot = el.getBoundingClientRect();
            measured[key] = {
              x: mouth.left - (slot.left + slot.width / 2),
              y: mouth.top - (slot.top + slot.height / 2),
            };
          });
          setOrigins(measured);
        }
        setPhase('cards');
      }, TEAR_MS);
    } else if (phase === 'star') {
      // Mede na hora de voar: o quadro já rolou até o time.
      id = window.setTimeout(() => {
        const next = order[shown];
        const from = starRef.current?.getBoundingClientRect();
        const to =
          next &&
          slotRefs.current
            .get(`${next.team}:${next.slot}`)
            ?.getBoundingClientRect();
        if (from && to) {
          setFlight({
            x: to.left + to.width / 2 - (from.left + from.width / 2),
            y: to.top + to.height / 2 - (from.top + from.height / 2),
            scale: to.width / from.width,
          });
        }
        setPhase('fly');
      }, STAR_MS);
    } else if (phase === 'fly') {
      id = window.setTimeout(() => {
        setShown((s) => s + 1);
        setFlight(null);
        setPhase('cards');
      }, FLY_MS);
    } else if (shown < (endsAt[teamPos] ?? order.length)) {
      id = window.setTimeout(() => {
        if (starIndexes.has(shown)) setPhase('star');
        else setShown((s) => s + 1);
      }, step);
    } else if (teamPos < teamSeq.length - 1) {
      // Time completo: pausa curta e vem o pacote do próximo.
      id = window.setTimeout(() => {
        setTeamPos((t) => t + 1);
        setPhase('pack');
      }, TEAM_HOLD_MS);
    } else {
      id = window.setTimeout(
        () => (hasMatch ? setPhase('versus') : finish()),
        HOLD_MS,
      );
    }
    return () => window.clearTimeout(id);
  }, [
    phase,
    shown,
    teamPos,
    endsAt,
    teamSeq,
    order,
    starIndexes,
    step,
    hasMatch,
    finish,
  ]);

  const packTeam = teamSeq[teamPos] ?? 0;
  const onPack = phase === 'pack' || phase === 'tear';
  const starSlot =
    phase === 'star' || phase === 'fly' ? order[shown] : undefined;
  const star = starSlot && result.teams[starSlot.team]?.players[starSlot.slot];

  const teamDone = (pos: number) => shown >= (endsAt[pos] ?? Infinity);
  const mouthUp = !onPack && !teamDone(teamPos);

  // Tela baixa: garante que o time que está recebendo cartas está à vista.
  useEffect(() => {
    if (phase !== 'cards') return;
    teamRefs.current[packTeam]?.scrollIntoView({
      block: 'nearest',
      behavior: 'smooth',
    });
  }, [phase, packTeam, shown]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Revelação do sorteio"
      // z-70: acima da splash (z-60). Num carregamento completo da página a
      // splash subiria por cima e o pacote rasgaria escondido; o pacote já é a
      // abertura, então ele assume a tela.
      // overflow-clip, não hidden: o pacote escondido abaixo da tela deixaria o
      // contêiner rolável, e o scrollIntoView levaria o "Pular" embora.
      className="fixed inset-0 z-70 flex flex-col overflow-clip bg-paper motion-reduce:hidden"
    >
      {/* z-10: o topo do pacote voa por aqui no rasgo; "Pular" fica por cima. */}
      <div className="relative z-10 mx-auto flex w-full max-w-md items-center justify-between gap-3 px-4 pb-2 pt-[max(1.25rem,env(safe-area-inset-top))]">
        <p className="font-display text-xl uppercase leading-none tracking-tight text-ink">
          {phase === 'versus'
            ? match?.next === undefined
              ? 'O confronto'
              : 'Quem começa'
            : !onPack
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
        aria-hidden={onPack}
        className={cn(
          'mx-auto w-full max-w-md flex-1 space-y-3 overflow-y-auto px-4 pb-6 pt-2 transition-opacity duration-300',
          onPack ? 'opacity-0' : 'opacity-100',
        )}
      >
        {result.teams.map((team, t) => {
          const club = clubs[t]!;
          const color = clubColor(club.name);
          const complete = teamDone(teamSeq.indexOf(t));
          return (
            <div
              key={t}
              ref={(el) => {
                teamRefs.current[t] = el;
              }}
              className={cn(
                'relative rounded-2xl border bg-paper-soft p-2.5',
                color.border,
              )}
            >
              {complete && (
                <span
                  aria-hidden
                  className={cn(
                    'pack-team-glow pointer-events-none absolute inset-0 rounded-2xl',
                    color.text,
                  )}
                />
              )}
              <p className="mb-2 flex items-center gap-2 px-1">
                <span
                  className={cn(
                    'truncate font-display text-base uppercase tracking-wide',
                    color.text,
                  )}
                >
                  {club.name}
                </span>
              </p>
              <div
                className="grid gap-1.5"
                style={{
                  gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
                }}
              >
                {team.players.map((player, slot) => {
                  const index = revealIndex.get(`${t}:${slot}`) ?? Infinity;
                  const revealed = index < shown;
                  return (
                    <div
                      key={player.id}
                      className="flex min-w-0 flex-col gap-1"
                    >
                      <div
                        ref={(el) => {
                          if (el) slotRefs.current.set(`${t}:${slot}`, el);
                        }}
                        className="relative aspect-847/1184 rounded-[8%] border border-dashed border-line"
                      >
                        <div
                          className={cn(
                            'absolute inset-0',
                            // O destaque chega voando, já virado: sem queda.
                            !revealed
                              ? 'opacity-0'
                              : starIndexes.has(index)
                                ? 'pack-card-landed'
                                : 'pack-card-drop',
                          )}
                          style={flightVars(origins[`${t}:${slot}`])}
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

      {/* Fica montado desde o começo: a medida da boca precisa existir no
          rasgo. Abaixo das cartas (z-3) pra elas saírem por cima. */}
      <div
        aria-hidden
        className={cn(
          'pointer-events-none absolute bottom-0 left-1/2 z-2 aspect-659/1095 h-[min(30dvh,16rem)] -translate-x-1/2 transition-transform duration-300 ease-out',
          mouthUp ? 'translate-y-[45%]' : 'translate-y-full',
        )}
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- export estático, sem otimizador */}
        <img
          src="/figurinhas/pacote-aberto-corpo.webp"
          alt=""
          className="size-full"
        />
      </div>
      {/* A boca, já na posição final: o pacote pode ainda estar subindo na
          hora de medir. 40% da altura do pacote acima do pé da tela. */}
      <span
        ref={mouthRef}
        aria-hidden
        className="absolute bottom-[calc(min(30dvh,16rem)*0.4)] left-1/2"
      />

      {star && (
        <div className="pointer-events-none absolute inset-0 z-5 grid place-items-center">
          <div
            className={cn(
              'pack-star-backdrop absolute inset-0 bg-ink/60 transition-opacity duration-300',
              phase === 'fly' && 'opacity-0',
            )}
          />
          <div className="relative flex flex-col items-center gap-3">
            <div
              ref={starRef}
              className="pack-star relative aspect-847/1184 w-[min(72vw,18rem,42dvh)]"
              style={{
                transition: `transform ${FLY_MS}ms cubic-bezier(0.5, 0, 0.2, 1)`,
                transform: flight
                  ? `translate(${flight.x}px, ${flight.y}px) scale(${flight.scale})`
                  : undefined,
              }}
            >
              <div className="pack-card">
                <div className="pack-card__face [&>article]:w-full">
                  <PlayerCard player={star} />
                </div>
                <div
                  aria-hidden
                  className="pack-card__face pack-card__back [&>article]:w-full"
                >
                  <PlayerCard player={star} side="back" />
                </div>
              </div>
            </div>
            <p
              className={cn(
                'text-center font-display text-2xl uppercase leading-tight tracking-tight text-paper transition-opacity duration-200',
                phase === 'fly' && 'opacity-0',
              )}
            >
              {/* O nome só entra depois do giro, pra não entregar a carta. */}
              <span className="pack-star-name block">{star.name}</span>
              <span className="block text-sm text-paper/80">
                fecha o {clubs[packTeam]?.name}
              </span>
            </p>
          </div>
        </div>
      )}

      {phase === 'versus' && match && (
        <Matchup
          home={clubs[match.home]!.name}
          away={clubs[match.away]!.name}
          next={match.next === undefined ? undefined : clubs[match.next]!.name}
          onClose={finish}
        />
      )}

      {onPack && (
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
            {clubs[packTeam]
              ? `${clubs[packTeam].name} · toque para rasgar`
              : 'Toque para rasgar'}
          </p>
        </div>
      )}
    </div>
  );
}

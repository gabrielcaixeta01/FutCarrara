import { cn } from '@/lib/utils';
import type { ClubName } from '@/lib/teams';
import { clubColor } from './teamColors';

interface Props {
  home: ClubName;
  away: ClubName;
  /** Com 3+ times: quem entra depois do primeiro jogo. */
  next?: ClubName;
  onClose: () => void;
}

function Banner({ club, className }: { club: ClubName; className: string }) {
  return (
    <span
      className={cn(
        'block w-full rounded-2xl px-4 py-7 text-center font-display text-4xl uppercase leading-none tracking-tight text-paper shadow-lg',
        clubColor(club).solid,
        className,
      )}
    >
      {club}
    </span>
  );
}

/** Fecho da revelação: as duas faixas batem uma na outra. Espera o toque. */
export function Matchup({ home, away, next, onClose }: Props) {
  return (
    <button
      type="button"
      onClick={onClose}
      aria-label="Ver os times"
      className="absolute inset-0 z-6 flex items-center justify-center overflow-hidden bg-paper px-5 focus:outline-none"
    >
      <span className="matchup-shake flex w-full max-w-sm flex-col items-center gap-3">
        <Banner club={home} className="matchup-home" />
        <span className="matchup-x font-display text-5xl leading-none text-ink">
          ×
        </span>
        <Banner club={away} className="matchup-away" />
        {next && (
          <span className="matchup-note mt-6 font-display text-lg uppercase tracking-tight text-ink-soft">
            Próximo: <span className={clubColor(next).text}>{next}</span>
          </span>
        )}
      </span>
      <span
        aria-hidden
        className="matchup-note absolute inset-x-0 bottom-6 text-center text-sm font-semibold text-ink-soft"
      >
        toque para ver os times
      </span>
    </button>
  );
}

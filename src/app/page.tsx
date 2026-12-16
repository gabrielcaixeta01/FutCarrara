import Link from 'next/link';
import { ArrowRight, Newspaper, Shuffle, Users, type LucideIcon } from 'lucide-react';
import { HomeTagline } from '@/components/home/HomeTagline';
import { cn } from '@/lib/utils';

/* Figurinha: borda branca grossa e uma sombra chapada (sem blur), como o
   papel colado no álbum. A rotação é leve e fixa em cada peça. */
const STICKER =
  'border-[5px] border-paper-raised outline outline-1 outline-line shadow-[0_3px_0_0_var(--color-line)]';

export default function HomePage() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col px-6 pt-[max(3rem,env(safe-area-inset-top))] pb-10">
      <header className="team-reveal">
        <p className="font-display text-2xl uppercase leading-none tracking-wide text-field-deep">
          Fut Carrara
        </p>
        <h1 className="mt-1 font-display text-[9.5rem] leading-[0.8] tracking-tighter text-ink">
          2027
        </h1>
        <div className="mt-5">
          <HomeTagline />
        </div>
      </header>

      <div className="mt-10">
        {/* Sortear é o motivo do app existir: ocupa o palco sozinho. */}
        <div className="team-reveal" style={{ animationDelay: '90ms' }}>
          <Link
            href="/sorteio"
            className={cn(
              STICKER,
              '-rotate-1 group block rounded-lg bg-field p-5 text-paper-raised transition-transform active:scale-[0.99] focus:outline-none focus-visible:ring-2 focus-visible:ring-field-deep focus-visible:ring-offset-2 focus-visible:ring-offset-paper',
            )}
          >
            <div className="flex items-start justify-between">
              <span className="flex size-12 items-center justify-center rounded-md bg-sun text-ink">
                <Shuffle className="size-6" strokeWidth={2.5} />
              </span>
              <ArrowRight className="size-6 transition-transform group-hover:translate-x-1" />
            </div>
            <span className="mt-6 block font-display text-5xl uppercase leading-[0.9] tracking-tight">
              Sortear
              <br />
              times
            </span>
            <p className="mt-3 max-w-52 text-sm font-semibold leading-snug text-paper-raised/85">
              Marca quem veio. O sorteio faz o resto.
            </p>
          </Link>
        </div>

        <nav className="mt-5 grid grid-cols-2 gap-4">
          <div className="team-reveal" style={{ animationDelay: '170ms' }}>
            <SecondaryCard
              href="/elenco"
              icon={Users}
              title="Elenco"
              desc="Quem é quem no grupo."
              tilt="rotate-1"
            />
          </div>
          <div className="team-reveal" style={{ animationDelay: '240ms' }}>
            <SecondaryCard
              href="/noticias"
              icon={Newspaper}
              title="Notícias"
              tilt="-rotate-1"
            />
          </div>
        </nav>
      </div>
    </main>
  );
}

function SecondaryCard({
  href,
  icon: Icon,
  title,
  desc,
  tilt,
}: {
  href: string;
  icon: LucideIcon;
  title?: string;
  desc?: string;
  tilt: string;
}) {
  return (
    <Link
      href={href}
      className={cn(
        STICKER,
        tilt,
        'group flex h-full flex-col gap-3 rounded-lg bg-paper-raised p-3.5 transition-transform active:scale-[0.99] focus:outline-none focus-visible:ring-2 focus-visible:ring-field',
      )}
    >
      <span className="flex size-10 items-center justify-center rounded-md bg-sun text-ink">
        <Icon className="size-5" />
      </span>
      <span>
        {title && (
          <span className="block font-display text-2xl uppercase leading-none tracking-wide text-ink">
            {title}
          </span>
        )}
        {desc && <span className="mt-1 block text-xs text-ink-soft">{desc}</span>}
      </span>
    </Link>
  );
}

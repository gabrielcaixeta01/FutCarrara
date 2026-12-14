import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, Heart, Shuffle, Star, Users, type LucideIcon } from 'lucide-react';
import { HomeTagline } from '@/components/home/HomeTagline';
import { WeddingMemories } from '@/components/home/WeddingMemories';

export default function HomePage() {
  return (
    <main className="relative mx-auto flex min-h-dvh max-w-md flex-col">
      <WeddingMemories />

      {/* Capa da edição casado: o casal indo pro mar. A foto vai ancorada no
          pé (o céu sobra em cima, onde mora o botão das memórias) e o título
          entra por baixo do casal, no degradê que funde a foto com o fundo. */}
      <header>
        <div className="relative h-108 overflow-hidden">
          <Image
            src="/casado/praia.webp"
            alt="Carrara e a esposa de mãos dadas, indo pro mar"
            fill
            priority
            sizes="(max-width: 448px) 100vw, 448px"
            className="object-cover object-bottom"
          />
          {/* Topo escuro: o status bar do iOS é translúcido e o céu é claro */}
          <div
            aria-hidden
            className="absolute inset-x-0 top-0 h-28 bg-linear-to-b from-paper/70 to-transparent"
          />
          <div
            aria-hidden
            className="absolute inset-x-0 bottom-0 h-36 bg-linear-to-t from-paper via-paper/70 to-transparent"
          />
        </div>

        <div className="team-reveal relative -mt-12 space-y-3 px-6">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-sun/40 bg-paper/60 px-3 py-1 text-[0.65rem] font-bold uppercase tracking-[0.25em] text-field-deep backdrop-blur-sm">
            <Heart className="size-3 fill-current" />
            Edição recém-casado
          </span>
          <h1 className="font-display text-[4.25rem] uppercase leading-[0.82] tracking-tight text-ink">
            Fut
            <br />
            Carrara
          </h1>
          <HomeTagline />
        </div>
      </header>

      <div className="px-6">
        {/* Herói: sortear é o motivo do app existir, então ocupa o palco sozinho.
            É o único bloco de cor cheia do app — o resto da página fica quieto. */}
        <div className="team-reveal mt-8" style={{ animationDelay: '90ms' }}>
          <Link
            href="/sorteio"
            className="group relative block overflow-hidden rounded-3xl bg-linear-to-br from-field to-field-deep p-6 text-paper transition-all active:scale-[0.99] focus:outline-none focus-visible:ring-2 focus-visible:ring-field-soft focus-visible:ring-offset-2 focus-visible:ring-offset-paper"
          >
            {/* Ondas como marca d'água, cortadas pela borda do card */}
            <svg
              aria-hidden
              viewBox="0 0 200 120"
              className="pointer-events-none absolute -bottom-6 -right-8 w-56 opacity-[0.16]"
            >
              {[30, 55, 80].map((y) => (
                <path
                  key={y}
                  d={`M0 ${y} q25 -16 50 0 t50 0 t50 0 t50 0`}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="5"
                  strokeLinecap="round"
                />
              ))}
            </svg>

            <div className="flex items-start justify-between">
              <span className="flex size-12 items-center justify-center rounded-2xl bg-paper text-field">
                <Shuffle className="size-6" strokeWidth={2.5} />
              </span>
              <ArrowRight className="size-6 transition-transform group-hover:translate-x-1" />
            </div>

            <span className="mt-6 block font-display text-5xl uppercase leading-[0.9] tracking-tight">
              Tirar
              <br />
              times
            </span>
            <p className="mt-3 max-w-52 text-sm font-semibold leading-snug text-paper/80">
              Marca quem veio. O sorteio faz o resto.
            </p>
          </Link>
        </div>

        <nav className="mt-3 grid grid-cols-2 gap-3">
          <div className="team-reveal" style={{ animationDelay: '170ms' }}>
            <SecondaryCard
              href="/elenco"
              icon={Users}
              title="Elenco"
              desc="Quem é quem no grupo."
            />
          </div>
          <div className="team-reveal" style={{ animationDelay: '240ms' }}>
            <SecondaryCard
              href="/destaques"
              icon={Star}
              title="Cartas"
              desc="Os mitos da pelada."
            />
          </div>
        </nav>

        <WeddingPolaroid />
      </div>
    </main>
  );
}

/** O mural do casamento: a foto P&B como polaroid torta, com a legenda da resenha. */
function WeddingPolaroid() {
  return (
    <section
      className="team-reveal mt-10 flex flex-col items-center"
      style={{ animationDelay: '320ms' }}
    >
      <figure className="w-64 -rotate-3 rounded-sm bg-ink p-3 pb-4 shadow-[0_24px_60px_-24px_rgba(27,26,23,0.35)]">
        <div className="relative aspect-square overflow-hidden rounded-xs">
          <Image
            src="/casado/beijo.webp"
            alt="Carrara e a esposa se abraçando na praia, no dia do casamento"
            fill
            sizes="232px"
            className="object-cover"
          />
        </div>
        <figcaption className="mt-3 text-center font-display text-xl uppercase leading-none tracking-wide text-paper">
          Ele disse sim
        </figcaption>
      </figure>
      <p className="mt-6 max-w-64 text-center text-sm text-ink-soft">
        Primeiro fut do Carrara casado.{' '}
        <span className="text-ink">Pega leve na canela do noivo.</span>
      </p>
    </section>
  );
}

function SecondaryCard({
  href,
  icon: Icon,
  title,
  desc,
}: {
  href: string;
  icon: LucideIcon;
  title: string;
  desc: string;
}) {
  return (
    <Link
      href={href}
      className="group flex h-full flex-col gap-3 rounded-2xl border border-line bg-paper-soft p-4 transition-colors hover:border-field/50 active:scale-[0.99] focus:outline-none focus-visible:ring-2 focus-visible:ring-field"
    >
      <span className="flex size-10 items-center justify-center rounded-xl bg-paper-raised text-field">
        <Icon className="size-5" />
      </span>
      <span>
        <span className="block font-display text-lg uppercase tracking-wide text-ink">
          {title}
        </span>
        <span className="mt-0.5 block text-xs text-ink-soft">{desc}</span>
      </span>
    </Link>
  );
}

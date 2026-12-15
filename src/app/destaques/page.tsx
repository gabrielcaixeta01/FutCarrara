import Link from 'next/link';
import { ChevronLeft } from 'lucide-react';
import { AlbumGrid } from '@/components/cards/AlbumGrid';
import { sortAlbum } from '@/lib/album';
import { ROSTER } from '@/lib/roster';

const ALBUM = sortAlbum(ROSTER);

export default function AlbumPage() {
  return (
    <main className="mx-auto min-h-dvh max-w-md px-4 pb-6 pt-6">
      <header className="space-y-4 border-b border-line/70 pb-4">
        <Link
          href="/"
          className="inline-flex h-10 items-center gap-2 rounded-full border border-line bg-paper-soft px-3.5 text-sm font-semibold text-ink-soft transition-colors hover:text-ink"
        >
          <ChevronLeft className="size-4" />
          Voltar
        </Link>

        <div className="space-y-2">
          <p className="text-xs font-bold uppercase tracking-[0.3em] text-field">
            Álbum
          </p>
          <h1 className="font-display text-4xl uppercase leading-none tracking-tight text-ink">
            Todas as cartas do grupo
          </h1>
          <p className="max-w-sm text-sm text-ink-soft">
            Toque numa carta pra ver de perto. Os aposentados ficam no fim.
          </p>
        </div>
      </header>

      <AlbumGrid players={ALBUM} />
    </main>
  );
}

import { NEWS } from '@/lib/news';

export default function NewsPage() {
  return (
    <main className="mx-auto min-h-dvh max-w-md px-4 pb-6 pt-6">
      <header className="border-b border-line/70 pb-4">
        <div className="space-y-2">
          <p className="text-xs font-bold uppercase tracking-[0.3em] text-field">
            Notícias
          </p>
          <h1 className="font-display text-4xl uppercase leading-none tracking-tight text-ink">
            O que rola no grupo
          </h1>
        </div>
      </header>

      <div className="mt-4 space-y-4">
        {NEWS.map((item) => (
          <article
            key={item.id}
            className="overflow-hidden rounded-2xl border border-line bg-paper-soft text-ink"
          >
            {/* eslint-disable-next-line @next/next/no-img-element -- export estático, sem otimizador */}
            <img
              src={item.cover}
              alt=""
              width={640}
              height={320}
              className="aspect-2/1 w-full object-cover"
            />
            <div className="space-y-2 p-4">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-field">
                {item.tag}
              </p>
              <h2 className="font-display text-2xl uppercase leading-none tracking-tight">
                {item.title}
              </h2>
              <p className="text-sm text-ink-soft">{item.body}</p>
            </div>
          </article>
        ))}
      </div>
    </main>
  );
}

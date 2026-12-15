import Link from 'next/link';

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-[60dvh] max-w-md flex-col items-center justify-center gap-4 px-4 text-center">
      <h1 className="font-display text-4xl uppercase leading-none tracking-tight text-ink">
        Bola pra fora
      </h1>
      <p className="text-ink-soft">Essa página não existe.</p>
      <Link
        href="/"
        className="h-11 rounded-xl bg-field px-5 font-semibold leading-11 text-paper hover:bg-field-soft"
      >
        Voltar pro início
      </Link>
    </main>
  );
}

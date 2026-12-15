'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Check, Copy, Eye, EyeOff, RefreshCw, Share2 } from 'lucide-react';
import type { DrawResult } from '@/types';
import { drawTeams, rerollStarters } from '@/lib/balance';
import { hasSeenReveal, loadLastResult, saveLastResult } from '@/lib/storage';
import { GROUP_NAME } from '@/lib/roster';
import { teamSelecoes } from '@/lib/teams';
import { formatForWhatsApp } from '@/lib/whatsapp';
import { CardViewer } from '@/components/cards/CardViewer';
import { TeamCard } from '@/components/resultado/TeamCard';
import { StartersBanner } from '@/components/resultado/StartersBanner';
import { PackReveal } from '@/components/resultado/PackReveal';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';

/** Só no client (effect/handler): window não existe no render do export. */
function prefersReducedMotion(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export default function ResultadoPage() {
  const [result, setResult] = useState<DrawResult | null>(null);
  const [loading, setLoading] = useState(true);
  // Pacotinho na frente do resultado: só num sorteio cuja revelação ainda não
  // foi vista nesta sessão, e nunca com "reduzir movimento".
  const [revealing, setRevealing] = useState(false);
  const [showLevels, setShowLevels] = useState(false);
  const [copied, setCopied] = useState(false);
  const [confirmReshuffle, setConfirmReshuffle] = useState(false);
  const [canShare, setCanShare] = useState(false);
  const [openId, setOpenId] = useState<string | null>(null);

  // sessionStorage só existe no client: por isso o resultado entra num effect.
  // navigator idem — e decidir o rótulo do botão no render quebraria a hidratação.
  // A decisão do pacotinho sai no mesmo effect, junto com o resultado: nada de
  // um frame com os times antes do pacote (nem do pacote antes de saber).
  useEffect(() => {
    const loaded = loadLastResult();
    setResult(loaded);
    setRevealing(
      loaded !== null && !hasSeenReveal(loaded.seed) && !prefersReducedMotion(),
    );
    setLoading(false);
    setCanShare(typeof navigator !== 'undefined' && !!navigator.share);
  }, []);

  async function sendToWhatsApp() {
    if (!result) return;
    const text = formatForWhatsApp(result, GROUP_NAME);

    // Folha de compartilhamento nativa (celular): um toque até o WhatsApp.
    if (canShare) {
      try {
        await navigator.share({ text });
        return;
      } catch (err) {
        // Fechar a folha sem escolher app não é erro — e não merece fallback.
        if (err instanceof DOMException && err.name === 'AbortError') return;
      }
    }

    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Sem share nem clipboard: não trava o app.
    }
  }

  // Re-sortear quem começa mantém a seed: os times são os mesmos, sem pacotinho.
  function rerollStartersHandler() {
    if (!result) return;
    const next = rerollStarters(result, Date.now());
    setResult(next);
    saveLastResult(next);
  }

  function reshuffle() {
    if (!result) return;
    const pool = result.teams.flatMap((t) => t.players);
    // Mantém os mesmos tamanhos do sorteio atual, inclusive um 6-6-5.
    const sizes = result.teams.map((t) => t.players.length);
    // Re-sortear mantém as travas: as regras do sorteio vão junto. Já valeram
    // com este mesmo pool e estes tamanhos, então não lança.
    const next = drawTeams(pool, sizes, Date.now(), undefined, result.rules);

    setResult(next);
    saveLastResult(next);
    setConfirmReshuffle(false);
    // Seed nova, times novos: abre outro pacotinho.
    setRevealing(!prefersReducedMotion());
  }

  // Times de tamanhos diferentes (6-6-5): aí vale dizer quantos são em cada.
  const unevenSizes = result
    ? new Set(result.teams.map((t) => t.players.length)).size > 1
    : false;

  // Seleções sorteadas pela seed (estáveis no reroll de starters).
  const selecoes = result ? teamSelecoes(result.seed, result.teams.length) : [];

  return (
    <main className="mx-auto min-h-dvh max-w-md px-4 pb-6">
      <header className="flex items-end justify-between gap-3 border-b border-line/70 pb-4 pt-6">
        <h1 className="font-display text-4xl uppercase leading-none tracking-tight text-ink">
          Resultado
        </h1>
        {result && (
          <button
            type="button"
            onClick={() => setShowLevels((v) => !v)}
            className="flex items-center gap-1.5 rounded-full border border-line bg-paper-soft px-3 py-1.5 text-xs font-semibold text-ink-soft transition-colors hover:text-ink"
          >
            {showLevels ? (
              <EyeOff className="size-4" />
            ) : (
              <Eye className="size-4" />
            )}
            {showLevels ? 'ocultar overall' : 'ver overall'}
          </button>
        )}
      </header>

      {result && revealing && (
        <PackReveal
          key={result.seed}
          result={result}
          onDone={() => setRevealing(false)}
        />
      )}

      {loading ? (
        <p className="py-16 text-center text-sm text-ink-soft/75">Carregando…</p>
      ) : revealing ? null : !result ? (
        <div className="flex flex-col items-center gap-4 py-16 text-center">
          <p className="text-ink-soft">Nenhum sorteio ainda.</p>
          <Link
            href="/sorteio"
            className="h-11 rounded-xl bg-field px-5 font-semibold leading-11 text-paper hover:bg-field-soft"
          >
            Tirar times
          </Link>
        </div>
      ) : (
        <div className="space-y-4 pt-4">
          {result.starters && (
            <div className="team-reveal">
              <StartersBanner
                starters={result.starters}
                next={result.next}
                selecoes={selecoes}
                onReroll={rerollStartersHandler}
              />
            </div>
          )}

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {result.teams.map((team, i) => (
              <div
                key={i}
                className="team-reveal"
                style={{ animationDelay: `${(i + 1) * 80}ms` }}
              >
                <TeamCard
                  selecao={selecoes[i]!}
                  team={team}
                  showLevels={showLevels}
                  showSize={unevenSizes}
                  onOpenPlayer={setOpenId}
                />
              </div>
            ))}
          </div>

          <div className="space-y-3 pt-2">
            <button
              type="button"
              onClick={sendToWhatsApp}
              className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-field font-semibold text-paper transition-colors hover:bg-field-soft focus:outline-none focus-visible:ring-2 focus-visible:ring-field-soft"
            >
              {copied ? (
                <Check className="size-5" />
              ) : canShare ? (
                <Share2 className="size-5" />
              ) : (
                <Copy className="size-5" />
              )}
              {copied
                ? 'Copiado!'
                : canShare
                  ? 'Mandar pro grupo'
                  : 'Copiar pra WhatsApp'}
            </button>
            <button
              type="button"
              onClick={() => setConfirmReshuffle(true)}
              className="flex h-12 w-full items-center justify-center gap-2 rounded-xl border border-line font-medium text-ink transition-colors hover:bg-line focus:outline-none focus-visible:ring-2 focus-visible:ring-field"
            >
              <RefreshCw className="size-5" />
              Sortear de novo
            </button>
          </div>
        </div>
      )}

      <CardViewer
        players={result?.teams.flatMap((t) => t.players) ?? []}
        openId={openId}
        onChange={setOpenId}
      />

      <ConfirmDialog
        open={confirmReshuffle}
        title="Sortear de novo?"
        message="Descarta os times atuais e monta tudo de novo, com os mesmos jogadores."
        confirmLabel="Sortear"
        tone="primary"
        onConfirm={reshuffle}
        onCancel={() => setConfirmReshuffle(false)}
      />
    </main>
  );
}

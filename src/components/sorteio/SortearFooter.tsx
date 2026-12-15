'use client';

import { useState } from 'react';
import { Shuffle } from 'lucide-react';
import type { Format } from '@/types';
import { formatLabel, validFormats } from '@/lib/balance';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';

/**
 * Totais que fecham em algum arranjo, derivados do próprio balance.ts — a fonte
 * única dos formatos. O `n` alto é só pra varrer o intervalo todo; o que importa
 * é quais totais têm arranjo válido, pra sugerir o alvo mais próximo.
 */
const EXACT: readonly { total: number; label: string }[] = (() => {
  const out: { total: number; label: string }[] = [];
  for (let total = 1; total <= 40; total++) {
    const [best] = validFormats(total);
    if (best) out.push({ total, label: formatLabel(best) });
  }
  return out;
})();

/** Instrução acionável quando N não fecha: o que fazer pra chegar num total válido. */
function suggestion(n: number): string {
  const below = [...EXACT].reverse().find((e) => e.total < n);
  const above = EXACT.find((e) => e.total > n);
  const parts: string[] = [];
  if (below) parts.push(`tire ${n - below.total} (${below.label})`);
  if (above) parts.push(`chame +${above.total - n} (${above.label})`);
  return `${n} não dá pra dividir — ${parts.join(' ou ')}.`;
}

interface Props {
  count: number;
  /** Arranjos possíveis para o total atual. Vazio = não dá pra dividir. */
  formats: Format[];
  /** Regras sem solução: mostra o motivo e não deixa sortear até corrigir. */
  error?: string | null;
  onPick: (format: Format) => void;
  onClear: () => void;
}

/**
 * Barra fixa de status + ação. Um total pode fechar em mais de um arranjo
 * (20 → 4 times de 5 ou 3 times de 7-7-6): o primeiro vira o CTA grande e os
 * outros ficam como botões menores embaixo. Quando nenhum fecha, uma instrução
 * do que mudar. Sempre visível, pra tela ter um lugar só de status.
 */
export function SortearFooter({ count, formats, error = null, onPick, onClear }: Props) {
  // Limpar descarta dezenas de toques (e visitantes configurados) de uma vez:
  // vale uma pausa antes de acontecer.
  const [confirmClear, setConfirmClear] = useState(false);

  const [format, ...others] = formats;
  const blocked = error !== null;

  return (
    <>
      <div className="fixed inset-x-0 bottom-[calc(6rem+env(safe-area-inset-bottom))] z-20 mx-auto max-w-md px-4">
        <div className="space-y-2 rounded-2xl border border-line/70 bg-paper-soft/95 p-3 shadow-[0_10px_40px_-10px_rgba(27,26,23,0.25)] backdrop-blur-xl">
          <div className="flex items-center justify-between text-sm">
            <span>
              <span className="font-bold tabular-nums text-field">
                {count}
              </span>{' '}
              <span className="text-ink-soft">
                {count === 1 ? 'selecionado' : 'selecionados'}
              </span>
            </span>
            {count > 0 && (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                className="text-sm text-ink-soft underline-offset-2 hover:text-ink hover:underline"
              >
                Limpar
              </button>
            )}
          </div>

          {format ? (
            <>
              {error && (
                <p className="text-sm font-medium text-ball">{error}</p>
              )}
              <button
                type="button"
                disabled={blocked}
                onClick={() => onPick(format)}
                className="flex h-14 disabled:opacity-40 disabled:active:scale-100 w-full items-center justify-center gap-2.5 rounded-xl bg-field text-paper transition-all hover:bg-field-soft active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-field-soft"
              >
                <Shuffle className="size-6" strokeWidth={2.5} />
                <span className="font-display text-2xl uppercase leading-none tracking-wide">
                  Sortear {formatLabel(format)}
                </span>
              </button>

              {others.length > 0 && (
                <div className="flex gap-2">
                  {others.map((f) => (
                    <button
                      key={f.numTeams}
                      type="button"
                      disabled={blocked}
                      onClick={() => onPick(f)}
                      className="h-10 flex-1 disabled:opacity-40 rounded-xl border border-line text-sm font-medium text-ink-soft transition-colors hover:border-field hover:text-field"
                    >
                      ou {formatLabel(f)}
                    </button>
                  ))}
                </div>
              )}
            </>
          ) : (
            <p className="pb-0.5 text-sm text-ink-soft">
              {count === 0
                ? 'Toque em quem vai jogar hoje.'
                : suggestion(count)}
            </p>
          )}
        </div>
      </div>

      <ConfirmDialog
        open={confirmClear}
        title="Limpar seleção?"
        message="Desmarca todos os selecionados e remove os visitantes de hoje."
        confirmLabel="Limpar"
        onConfirm={() => {
          onClear();
          setConfirmClear(false);
        }}
        onCancel={() => setConfirmClear(false)}
      />
    </>
  );
}

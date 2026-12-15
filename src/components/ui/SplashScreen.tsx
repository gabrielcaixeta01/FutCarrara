'use client';

import { useEffect, useState, type CSSProperties } from 'react';
import { hasSeenSplash, markSplashSeen } from '@/lib/storage';

const DEFAULT_DURATION_MS = 2800;
const REDUCED_MOTION_DURATION_MS = 350;

export function SplashScreen() {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    // Uma vez por sessão: um reload (o service worker recarrega a página quando
    // sai versão nova) não pode tocar a abertura de novo. O CSS já esconde a
    // splash antes da hidratação (data-splash-seen no <html>); aqui só tiramos
    // do DOM.
    if (hasSeenSplash()) {
      setVisible(false);
      return;
    }
    // Marca já na entrada, pra um reload no meio da abertura também não repetir.
    markSplashSeen();

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    // A animação CSS começa no primeiro paint, bem antes da hidratação. O
    // tempo conta desde a abertura da página (performance.now), não desde este
    // effect, pra a remoção do DOM não ficar atrasada em relação ao fade.
    const timeoutMs = prefersReducedMotion
      ? REDUCED_MOTION_DURATION_MS
      : Math.max(0, DEFAULT_DURATION_MS + 300 - performance.now());

    const timeoutId = window.setTimeout(() => {
      setVisible(false);
    }, timeoutMs);

    return () => window.clearTimeout(timeoutId);
  }, []);

  if (!visible) {
    return null;
  }

  return (
    <div
      aria-hidden
      // Quem abre o app várias vezes pode pular a abertura com um toque.
      onClick={() => setVisible(false)}
      className="splash-screen splash-screen--boot"
      style={{ '--splash-duration': `${DEFAULT_DURATION_MS}ms` } as CSSProperties}
    >
      <div className="splash-screen__title px-6">
        <p className="font-display text-[4.25rem] uppercase leading-[0.82] tracking-tight text-ink">
          Fut
          <br />
          Carrara
        </p>
        <div className="splash-screen__sticker mx-auto mt-6 w-fit rounded-md border-[5px] border-paper-raised bg-field px-5 py-1 shadow-[0_3px_0_0_var(--color-line)] outline outline-line">
          <span className="font-display text-6xl leading-none tracking-tight text-sun">
            2027
          </span>
        </div>
      </div>
    </div>
  );
}

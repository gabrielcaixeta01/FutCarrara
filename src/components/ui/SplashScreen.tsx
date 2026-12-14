'use client';

import Image from 'next/image';
import { useEffect, useState, type CSSProperties } from 'react';

const DEFAULT_DURATION_MS = 2800;
const REDUCED_MOTION_DURATION_MS = 350;

export function SplashScreen() {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    const timeoutMs = prefersReducedMotion
      ? REDUCED_MOTION_DURATION_MS
      : DEFAULT_DURATION_MS;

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
      className="splash-screen splash-screen--boot"
      style={{ '--splash-duration': `${DEFAULT_DURATION_MS}ms` } as CSSProperties}
    >
      <div className="splash-screen__backdrop" />
      <div className="splash-screen__card splash-screen__card--wedding">
        <Image
          src="/casado/altar.webp"
          alt=""
          fill
          sizes="100vw"
          priority
          className="splash-screen__image"
        />
      </div>
      <div className="splash-screen__shade" />
      <div className="splash-screen__title">
        <p className="text-[0.7rem] font-bold uppercase tracking-[0.35em] text-field-deep">
          Edição recém-casado
        </p>
        <p className="mt-2 font-display text-6xl uppercase leading-[0.85] text-ink">
          Fut
          <br />
          Carrara
        </p>
      </div>
    </div>
  );
}
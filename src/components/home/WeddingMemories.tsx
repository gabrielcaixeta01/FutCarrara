'use client';

import { Play, X } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';

const VIDEO_SRC = '/casado/minhoca.mp4';

/**
 * Easter egg da edição casado: o botão no canto da capa abre o vídeo do Thiago
 * fazendo a minhoca na festa. Substituiu o do Mounjaro.
 */
export function WeddingMemories() {
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);

  return (
    <>
      <button
        type="button"
        aria-label="Ver memórias do casamento"
        className="absolute right-5 top-5 z-20 inline-flex h-11 items-center gap-2 rounded-full border border-sun/40 bg-paper-soft/90 pl-1.5 pr-3.5 text-field-deep shadow-[0_8px_24px_-12px_rgba(27,26,23,0.35)] backdrop-blur-sm transition-transform hover:scale-105 active:scale-95"
        onClick={() => setOpen(true)}
      >
        <span className="flex size-8 items-center justify-center rounded-full bg-sun text-paper">
          <Play className="ml-0.5 size-4 fill-current" />
        </span>
        <span className="font-display text-[0.72rem] uppercase tracking-[0.18em] text-ink">
          Memórias do casamento
        </span>
      </button>

      {open ? <MemoriesPlayer onClose={close} /> : null}
    </>
  );
}

function MemoriesPlayer({ onClose }: { onClose: () => void }) {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    // Com som, já que veio de um toque. Se o navegador barrar mesmo assim
    // (iOS antigo), toca mudo — os controles deixam ligar o som.
    video.play().catch(() => {
      video.muted = true;
      void video.play();
    });

    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Memórias do casamento"
      className="fixed inset-0 z-70 flex flex-col items-center justify-center gap-4 bg-paper/90 px-6 backdrop-blur-md"
      onClick={onClose}
    >
      <button
        type="button"
        aria-label="Fechar"
        className="absolute right-5 top-[max(1.25rem,env(safe-area-inset-top))] flex size-11 items-center justify-center rounded-full border border-line bg-paper-soft text-ink transition-transform active:scale-95"
        onClick={onClose}
      >
        <X className="size-5" />
      </button>

      <p className="text-[0.65rem] font-bold uppercase tracking-[0.3em] text-field-deep">
        Memórias do casamento
      </p>

      {/* O clique no vídeo não fecha: é onde ficam os controles. */}
      <video
        ref={videoRef}
        src={VIDEO_SRC}
        playsInline
        loop
        controls
        preload="auto"
        className="max-h-[72dvh] w-auto max-w-full rounded-3xl border border-sun/30 bg-black shadow-[0_24px_80px_-30px_rgba(27,26,23,0.35)]"
        onClick={(e) => e.stopPropagation()}
      />

      <p className="font-display text-2xl uppercase leading-none tracking-wide text-ink">
        Thiago Minhoca
      </p>
    </div>
  );
}

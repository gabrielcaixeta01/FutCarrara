/**
 * Posições das áreas das molduras (`public/figurinhas/moldura-*.webp`, 847x1184),
 * em frações da carta (0–1). Copiadas de `design/figurinhas/medidas.json`; as
 * três molduras diferem em menos de 0,001, então uma constante serve às três.
 */
export interface FrameRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export const CARD_ASPECT = { width: 847, height: 1184 } as const;

export const CARD_FRAME: {
  window: FrameRect;
  seal: FrameRect;
  nameBanner: FrameRect;
  statStrip: FrameRect;
  statCells: readonly FrameRect[];
} = {
  window: { x: 0.1263, y: 0.0899, w: 0.7473, h: 0.6182 },
  seal: { x: 0.1494, y: 0.1085, w: 0.1901, h: 0.1343 },
  nameBanner: { x: 0.1004, y: 0.7196, w: 0.7993, h: 0.0659 },
  statStrip: { x: 0.1116, y: 0.8138, w: 0.7769, h: 0.0992 },
  statCells: [
    { x: 0.1116, y: 0.8138, w: 0.1257, h: 0.0992 },
    { x: 0.242, y: 0.8138, w: 0.1251, h: 0.0992 },
    { x: 0.3725, y: 0.8138, w: 0.1251, h: 0.0992 },
    { x: 0.5024, y: 0.8138, w: 0.1251, h: 0.0992 },
    { x: 0.6328, y: 0.8138, w: 0.1251, h: 0.0992 },
    { x: 0.7633, y: 0.8138, w: 0.1251, h: 0.0992 },
  ],
};

/** Posição em % do pai, pra `style` de um filho absoluto. */
export function frameStyle(r: FrameRect): {
  left: string;
  top: string;
  width: string;
  height: string;
} {
  return {
    left: `${r.x * 100}%`,
    top: `${r.y * 100}%`,
    width: `${r.w * 100}%`,
    height: `${r.h * 100}%`,
  };
}

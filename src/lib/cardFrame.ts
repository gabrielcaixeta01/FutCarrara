interface FrameArea {
  x: number;
  y: number;
  w: number;
  h: number;
}

interface CardFrame {
  photoWindow: FrameArea;
  seal: FrameArea;
  nameBanner: FrameArea;
  statCells: readonly [
    FrameArea,
    FrameArea,
    FrameArea,
    FrameArea,
    FrameArea,
    FrameArea,
  ];
}

export const CARD_FRAME = {
  photoWindow: { x: 0.1263, y: 0.0899, w: 0.7473, h: 0.6182 },
  seal: { x: 0.1494, y: 0.1085, w: 0.1901, h: 0.1343 },
  nameBanner: { x: 0.1004, y: 0.7196, w: 0.7993, h: 0.0659 },
  statCells: [
    { x: 0.1116, y: 0.8138, w: 0.1257, h: 0.0992 },
    { x: 0.242, y: 0.8138, w: 0.1251, h: 0.0992 },
    { x: 0.3725, y: 0.8138, w: 0.1251, h: 0.0992 },
    { x: 0.5024, y: 0.8138, w: 0.1251, h: 0.0992 },
    { x: 0.6328, y: 0.8138, w: 0.1251, h: 0.0992 },
    { x: 0.7633, y: 0.8138, w: 0.1251, h: 0.0992 },
  ],
} as const satisfies CardFrame;

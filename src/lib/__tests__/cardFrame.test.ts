import { describe, expect, it } from 'vitest';
import { CARD_FRAME, frameStyle, type FrameRect } from '@/lib/cardFrame';
import { colorIndexOf, initialsOf } from '@/lib/initials';

const inside = (r: FrameRect) =>
  r.x >= 0 && r.y >= 0 && r.w > 0 && r.h > 0 && r.x + r.w <= 1 && r.y + r.h <= 1;

describe('CARD_FRAME', () => {
  it('todas as áreas ficam dentro da carta [0,1]', () => {
    const { window, seal, nameBanner, statStrip, statCells } = CARD_FRAME;
    for (const r of [window, seal, nameBanner, statStrip, ...statCells]) {
      expect(inside(r)).toBe(true);
    }
  });

  it('tem 6 células dentro da faixa de atributos, em ordem e sem sobrepor', () => {
    const { statStrip, statCells } = CARD_FRAME;
    expect(statCells).toHaveLength(6);
    const eps = 1e-3;
    statCells.forEach((c, i) => {
      expect(c.x).toBeGreaterThanOrEqual(statStrip.x - eps);
      expect(c.x + c.w).toBeLessThanOrEqual(statStrip.x + statStrip.w + eps);
      expect(c.y).toBeGreaterThanOrEqual(statStrip.y - eps);
      expect(c.y + c.h).toBeLessThanOrEqual(statStrip.y + statStrip.h + eps);
      if (i > 0) {
        const p = statCells[i - 1];
        expect(c.x).toBeGreaterThanOrEqual(p.x + p.w - eps);
      }
    });
  });

  it('frameStyle converte fração em porcentagem', () => {
    expect(frameStyle({ x: 0.5, y: 0.25, w: 0.1, h: 0.2 })).toEqual({
      left: '50%',
      top: '25%',
      width: '10%',
      height: '20%',
    });
  });
});

describe('initialsOf', () => {
  it('pega a primeira letra de até duas palavras, em caixa alta', () => {
    expect(initialsOf('Caixeta')).toBe('C');
    expect(initialsOf('felipe fidalgo')).toBe('FF');
    expect(initialsOf('Pedro T(Bolt) Silva')).toBe('PT');
    expect(initialsOf('  Érico  ')).toBe('É');
  });

  it('nome vazio dá string vazia', () => {
    expect(initialsOf('   ')).toBe('');
  });
});

describe('colorIndexOf', () => {
  it('é estável e fica dentro do intervalo', () => {
    expect(colorIndexOf('Caixeta', 6)).toBe(colorIndexOf('Caixeta', 6));
    for (const n of ['A', 'Paulo Bluetooth', 'Léo', '']) {
      const i = colorIndexOf(n, 6);
      expect(i).toBeGreaterThanOrEqual(0);
      expect(i).toBeLessThan(6);
    }
  });

  it('ignora caixa e espaços nas pontas', () => {
    expect(colorIndexOf(' Caixeta ', 6)).toBe(colorIndexOf('caixeta', 6));
  });
});

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  hasSeenReveal,
  hasSeenSplash,
  loadLastResult,
  loadSelection,
  markRevealSeen,
  markSplashSeen,
  saveLastResult,
  saveSelection,
  type DrawSelection,
} from '../storage';
import type { DrawResult, Player, Skill } from '@/types';

/** sessionStorage mínimo em memória — só o que storage.ts usa. */
function fakeSessionStorage(): Pick<Storage, 'getItem' | 'setItem' | 'removeItem'> {
  const data = new Map<string, string>();
  return {
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => {
      data.set(key, value);
    },
    removeItem: (key) => {
      data.delete(key);
    },
  };
}

const player = (name: string, skill: Skill): Player => ({
  id: name,
  name,
  skill,
  active: true,
});

const RESULT: DrawResult = {
  teams: [
    { players: [player('Ana', 3), player('Bruno', 4)], total: 7, avg: 3.5 },
    { players: [player('Carla', 3.5), player('Diego', 3.5)], total: 7, avg: 3.5 },
  ],
  seed: 123,
  spread: 0,
  avgSpread: 0,
};

describe('storage (com sessionStorage)', () => {
  beforeEach(() => {
    vi.stubGlobal('window', { sessionStorage: fakeSessionStorage() });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('abertura: só vale depois de marcada, dentro da sessão', () => {
    expect(hasSeenSplash()).toBe(false);
    markSplashSeen();
    expect(hasSeenSplash()).toBe(true);
  });

  it('faz round-trip do resultado', () => {
    saveLastResult(RESULT);
    expect(loadLastResult()).toEqual(RESULT);
  });

  it('round-trip preserva starters, next e starterSeed', () => {
    const withStarters: DrawResult = {
      ...RESULT,
      starters: [0, 1],
      next: 2,
      starterSeed: 456,
    };
    saveLastResult(withStarters);
    expect(loadLastResult()).toEqual(withStarters);
  });

  it('um sorteio novo substitui o anterior', () => {
    saveLastResult(RESULT);
    const novo: DrawResult = { ...RESULT, seed: 999 };
    saveLastResult(novo);
    expect(loadLastResult()?.seed).toBe(999);
  });

  it('JSON corrompido não derruba: retorna null', () => {
    window.sessionStorage.setItem('futcarrara:lastResult', '{corrompido');
    expect(loadLastResult()).toBeNull();
  });

  it('shape errado é rejeitado (skill fora dos passos de 0.5)', () => {
    const invalid = {
      ...RESULT,
      teams: [{ players: [{ ...player('Ana', 3), skill: 3.7 }], total: 3.7, avg: 3.7 }],
    };
    window.sessionStorage.setItem('futcarrara:lastResult', JSON.stringify(invalid));
    expect(loadLastResult()).toBeNull();
  });

  it('faz round-trip da seleção', () => {
    const selection: DrawSelection = {
      selectedIds: ['a', 'b', 'c'],
      guests: [{ ...player('Zé', 3), guest: true }],
    };
    saveSelection(selection);
    expect(loadSelection()).toEqual(selection);
  });

  it('seleção com shape errado é rejeitada', () => {
    window.sessionStorage.setItem(
      'futcarrara:selection',
      JSON.stringify({ selectedIds: [1, 2], guests: [] }),
    );
    expect(loadSelection()).toBeNull();
  });

  it('resultado antigo (sem rules) carrega', () => {
    window.sessionStorage.setItem('futcarrara:lastResult', JSON.stringify(RESULT));
    expect(loadLastResult()).toEqual(RESULT);
  });

  it('round-trip preserva as regras do resultado', () => {
    const withRules: DrawResult = {
      ...RESULT,
      rules: { together: [['Ana', 'Bruno']], apart: [['Carla', 'Diego']] },
    };
    saveLastResult(withRules);
    expect(loadLastResult()).toEqual(withRules);
  });

  it.each([
    ['rules não é objeto', 'juntos'],
    ['falta apart', { together: [] }],
    ['par com 3 ids', { together: [['a', 'b', 'c']], apart: [] }],
    ['par com número', { together: [], apart: [['a', 1]] }],
    ['together não é array', { together: 'a,b', apart: [] }],
  ])('resultado com rules malformado → null (%s)', (_, rules) => {
    window.sessionStorage.setItem(
      'futcarrara:lastResult',
      JSON.stringify({ ...RESULT, rules }),
    );
    expect(() => loadLastResult()).not.toThrow();
    expect(loadLastResult()).toBeNull();
  });

  it('seleção com regras faz round-trip; sem regras continua valendo', () => {
    const selection: DrawSelection = {
      selectedIds: ['a', 'b'],
      guests: [],
      rules: { together: [['a', 'b']], apart: [] },
    };
    saveSelection(selection);
    expect(loadSelection()).toEqual(selection);
    saveSelection({ selectedIds: ['a'], guests: [] });
    expect(loadSelection()).toEqual({ selectedIds: ['a'], guests: [] });
  });

  it('seleção com rules malformado → null', () => {
    window.sessionStorage.setItem(
      'futcarrara:selection',
      JSON.stringify({ selectedIds: ['a'], guests: [], rules: { together: [[1, 2]], apart: [] } }),
    );
    expect(() => loadSelection()).not.toThrow();
    expect(loadSelection()).toBeNull();
  });

  it('revelação vista: false antes de marcar, true depois, false pra outra seed', () => {
    expect(hasSeenReveal(1)).toBe(false);
    markRevealSeen(1);
    expect(hasSeenReveal(1)).toBe(true);
    expect(hasSeenReveal(2)).toBe(false);
  });

  it('revelação guarda só o número da seed, sem mexer no resultado', () => {
    saveLastResult(RESULT);
    markRevealSeen(RESULT.seed);
    expect(window.sessionStorage.getItem('futcarrara:revealSeen')).toBe(String(RESULT.seed));
    expect(loadLastResult()).toEqual(RESULT);
  });

  it('revelação com valor lixo no storage → false', () => {
    window.sessionStorage.setItem('futcarrara:revealSeen', 'abc');
    expect(hasSeenReveal(Number.NaN)).toBe(false);
    expect(hasSeenReveal(0)).toBe(false);
  });

  it('resultado e seleção não se atropelam (chaves distintas)', () => {
    saveLastResult(RESULT);
    saveSelection({ selectedIds: ['a'], guests: [] });
    expect(loadLastResult()).toEqual(RESULT);
    expect(loadSelection()).toEqual({ selectedIds: ['a'], guests: [] });
  });
});

describe('storage (sem window — SSR)', () => {
  it('load retorna null e save não lança', () => {
    expect(loadLastResult()).toBeNull();
    expect(loadSelection()).toBeNull();
    expect(() => saveLastResult(RESULT)).not.toThrow();
    expect(() => saveSelection({ selectedIds: [], guests: [] })).not.toThrow();
  });

  it('abertura: storage indisponível → false, sem exceção', () => {
    expect(() => markSplashSeen()).not.toThrow();
    expect(hasSeenSplash()).toBe(false);
  });

  it('revelação: storage indisponível → false, sem exceção', () => {
    expect(() => markRevealSeen(1)).not.toThrow();
    expect(hasSeenReveal(1)).toBe(false);
  });
});

describe('storage (sessionStorage que lança)', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('revelação: getItem/setItem lançando → false, sem exceção', () => {
    const boom = () => {
      throw new Error('SecurityError');
    };
    vi.stubGlobal('window', {
      sessionStorage: { getItem: boom, setItem: boom, removeItem: boom },
    });
    expect(() => markRevealSeen(1)).not.toThrow();
    expect(hasSeenReveal(1)).toBe(false);
  });
});

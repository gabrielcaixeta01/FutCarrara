import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { NEWS } from '../news';

describe('NEWS', () => {
  it('não repete id', () => {
    expect(new Set(NEWS.map((n) => n.id)).size).toBe(NEWS.length);
  });

  it('toda capa existe em public/', () => {
    for (const n of NEWS)
      expect(existsSync(`public${n.cover}`), n.cover).toBe(true);
  });
});

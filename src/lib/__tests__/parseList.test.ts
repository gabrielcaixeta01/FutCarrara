import { describe, expect, it } from 'vitest';
import type { Player } from '@/types';
import { matchList } from '@/lib/parseList';

function p(id: string, name: string, active = true): Player {
  return { id, name, skill: 3, active };
}

const ROSTER: Player[] = [
  p('carrara', 'Carrara'),
  p('pedro-andrade', 'Pedro Andrade'),
  p('gb', 'GB'),
  p('thiago-m', 'Thiago M'),
  p('jose-renato', 'José Renato'),
  p('felipe-fidalgo', 'Felipe Fidalgo'),
  p('caue', 'Cauê'),
  p('marcelo', 'Marcelo'),
  p('jaques', 'Jaques'),
  p('caixeta', 'Caixeta'),
  p('aquino', 'Aquino'),
  p('lucas-aquino', 'Lucas Aquino'),
  p('diego-s', 'Diego S'),
  p('diego-g', 'Diego G'),
];

/** Word joiner (U+2060) por escape: cru, sumiria do arquivo sem ninguém ver. */
const WJ = '\u2060';

/** A lista real do grupo, com os invisíveis que o WhatsApp cola junto. */
const REAL_LIST = `Fut Sabado 9:00 Real
1. Carrara
2. Pedro Andrade
3. ${WJ}GB
4. ${WJ}Thiago
5. ${WJ}José Renato
6. ${WJ}Felipe Fidalgo
7. Caue
8. ${WJ}Marcelo
9. ${WJ}Jaques
10. Caixeta
11. ${WJ}Aquino`;

describe('matchList', () => {
  it('reconhece a lista real inteira, na ordem', () => {
    const r = matchList(REAL_LIST, ROSTER);
    expect(r.matched.map((m) => m.player.name)).toEqual([
      'Carrara',
      'Pedro Andrade',
      'GB',
      'Thiago M',
      'José Renato',
      'Felipe Fidalgo',
      'Cauê',
      'Marcelo',
      'Jaques',
      'Caixeta',
      'Aquino',
    ]);
    expect(r.ambiguous).toEqual([]);
    expect(r.unknown).toEqual([]);
  });

  it('ignora o cabeçalho quando a lista é numerada', () => {
    const r = matchList(REAL_LIST, ROSTER);
    expect(r.unknown).not.toContain('Fut Sabado 9:00 Real');
  });

  it('aceita lista sem numeração', () => {
    const r = matchList('Carrara\nGB\nJaques', ROSTER);
    expect(r.matched).toHaveLength(3);
    expect(r.unknown).toEqual([]);
  });

  it('aceita bullets e outros separadores de numeração', () => {
    const r = matchList('- Carrara\n• GB\n3) Jaques\n4 - Caixeta', ROSTER);
    expect(r.matched.map((m) => m.player.name)).toEqual([
      'Carrara',
      'GB',
      'Jaques',
      'Caixeta',
    ]);
  });

  it('casa sem acento nos dois sentidos', () => {
    const r = matchList('Caue\nJose Renato', ROSTER);
    expect(r.matched.map((m) => m.player.name)).toEqual(['Cauê', 'José Renato']);
  });

  it('casa por prefixo quando é único', () => {
    const r = matchList('Thiago', ROSTER);
    expect(r.matched[0]?.player.name).toBe('Thiago M');
  });

  it('nome exato ganha de quem só contém o nome', () => {
    const r = matchList('Aquino', ROSTER);
    expect(r.matched).toHaveLength(1);
    expect(r.matched[0]?.player.name).toBe('Aquino');
  });

  it('casa quando o nome colado é mais longo que o do elenco', () => {
    const r = matchList('Thiago Machado', ROSTER);
    expect(r.matched[0]?.player.name).toBe('Thiago M');
  });

  it('marca como ambíguo quando mais de um bate', () => {
    const roster = [...ROSTER, p('diego-p', 'Diego P')];
    const r = matchList('Diego', roster);
    expect(r.matched).toEqual([]);
    expect(r.ambiguous).toHaveLength(1);
    expect(r.ambiguous[0]?.raw).toBe('Diego');
    expect(r.ambiguous[0]?.candidates.map((c) => c.name)).toEqual([
      'Diego S',
      'Diego G',
      'Diego P',
    ]);
  });

  it('ignora aposentados', () => {
    const roster = [p('diego-s', 'Diego S'), p('diego-g', 'Diego G', false)];
    const r = matchList('Diego', roster);
    expect(r.matched[0]?.player.name).toBe('Diego S');
    expect(r.ambiguous).toEqual([]);
  });

  it('quem não bate com ninguém vira desconhecido', () => {
    const r = matchList('1. Carrara\n2. Fulano da Silva', ROSTER);
    expect(r.matched).toHaveLength(1);
    expect(r.unknown).toEqual(['Fulano da Silva']);
  });

  it('segundo nome igual vira desconhecido: é outra pessoa da lista', () => {
    const r = matchList('1. Thiago\n2. Thiago', ROSTER);
    expect(r.matched.map((m) => m.player.name)).toEqual(['Thiago M']);
    expect(r.unknown).toEqual(['Thiago']);
  });

  it('o nome exato fica com o jogador, mesmo vindo depois na lista', () => {
    const r = matchList('1. Thiago\n2. Thiago M', ROSTER);
    expect(r.matched.map((m) => m.raw)).toEqual(['Thiago M']);
    expect(r.unknown).toEqual(['Thiago']);
  });

  it('numera os desconhecidos repetidos', () => {
    const r = matchList('1. Fulano\n2. Fulano\n3. Fulano', ROSTER);
    expect(r.unknown).toEqual(['Fulano', 'Fulano (2)', 'Fulano (3)']);
  });

  it('preserva o texto original do desconhecido, sem a numeração', () => {
    const r = matchList(`7. ${WJ}Zé da Padaria`, ROSTER);
    expect(r.unknown).toEqual(['Zé da Padaria']);
  });

  it('ignora linhas vazias e espaços', () => {
    const r = matchList('\n  \n1. Carrara\n\n2. GB\n  ', ROSTER);
    expect(r.matched).toHaveLength(2);
    expect(r.unknown).toEqual([]);
  });

  it('texto vazio não devolve nada', () => {
    const r = matchList('   \n\n', ROSTER);
    expect(r).toEqual({ matched: [], ambiguous: [], unknown: [] });
  });

  it('guarda o texto colado de cada reconhecido', () => {
    const r = matchList('4. Thiago', ROSTER);
    expect(r.matched[0]?.raw).toBe('Thiago');
  });
});

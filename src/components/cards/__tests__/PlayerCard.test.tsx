import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { PlayerCard } from '@/components/cards/PlayerCard';
import { PlayerPhoto } from '@/components/ui/PlayerPhoto';
import type { Player } from '@/types';

const player: Player = {
  id: 'teste',
  name: 'Jogador Teste',
  skill: 3,
  active: true,
};

describe('PlayerPhoto', () => {
  it('usa a silhueta sem foto e preserva a mesma caixa com uma foto', () => {
    const fallback = renderToStaticMarkup(
      <PlayerPhoto name={player.name} size="md" />,
    );
    const withPhoto = renderToStaticMarkup(
      <PlayerPhoto name={player.name} photo="/players/teste.webp" size="md" />,
    );

    expect(fallback).toContain('src="/figurinhas/silhueta.webp"');
    expect(fallback).toContain('alt="Jogador Teste"');
    expect(fallback).toContain('loading="lazy"');
    expect(fallback.match(/<span class="([^"]*)"/)?.[1]).toBe(
      withPhoto.match(/<span class="([^"]*)"/)?.[1],
    );
  });
});

describe('PlayerPhoto com foto', () => {
  it('renderiza a foto já na primeira renderização, sem passar pela silhueta', () => {
    const markup = renderToStaticMarkup(
      <PlayerPhoto name={player.name} photo="/players/teste.webp" size="md" />,
    );

    expect(markup).toContain('src="/players/teste.webp"');
    expect(markup).not.toContain('silhueta.webp');
  });
});

describe('PlayerCard', () => {
  it('posiciona a foto sobre a janela da moldura', () => {
    const markup = renderToStaticMarkup(<PlayerCard player={player} />);

    expect(markup).toContain('left:12.63%');
    expect(markup).toContain('top:8.99%');
  });

  it('renderiza a frente por padrão, com tier derivado e proporção da moldura', () => {
    const markup = renderToStaticMarkup(<PlayerCard player={player} />);

    expect(markup).toContain('aria-label="Carta de Jogador Teste"');
    expect(markup).toContain('src="/figurinhas/moldura-bronze-superior.webp"');
    expect(markup).toContain('src="/figurinhas/silhueta.webp"');
    expect(markup).toContain('aspect-847/1184');
    expect(markup).toContain('RIT');
    expect(markup).toContain('CHU');
    expect(markup).toContain('PAS');
    expect(markup).toContain('DRI');
    expect(markup).toContain('DEF');
    expect(markup).toContain('FIS');
  });

  it('renderiza o verso acessível na mesma proporção quando solicitado', () => {
    const markup = renderToStaticMarkup(
      <PlayerCard player={player} side="back" />,
    );

    expect(markup).toContain('aria-label="Verso da carta de Jogador Teste"');
    expect(markup).toContain('src="/figurinhas/verso-carta.webp"');
    expect(markup).toContain('alt="Verso da carta de Jogador Teste"');
    expect(markup).toContain('aspect-847/1184');
    expect(markup).not.toContain('moldura-bronze-superior.webp');
  });
});

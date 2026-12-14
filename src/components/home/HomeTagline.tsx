'use client';

import { useEffect, useState } from 'react';
import { cn } from '@/lib/utils';

/**
 * Frases da abertura — uma sai sorteada a cada visita. Lista estática no
 * espírito do roster: pra mudar a resenha, edite aqui e faça deploy.
 */
const PHRASES = [
  'Hoje o sorteio não perdoa nem o craque.',
  'Time bom é o que o sorteio te dá.',
  'Pode chorar: o algoritmo não escuta.',
  'Quem faltou não escolhe time.',
  'Chega mais cedo e leva o colete bom.',
  'Perna de pau também tem vez.',
  'O algoritmo não tem amigo.',
  'Fim da panelinha do Carrara.',
  'Quem chega por último vai pro gol.',
  'Time que não corre, roda.',
  'Reclamação, só depois do segundo gol.',
  'A resenha começa no sorteio.',
  'Sem choro: o sorteio decidiu.',
  'Todo mundo é craque até a bola rolar.',
  'Algoritmo do sorteio já está com medo da panelinha.',
  'Faltam dez minutos e a galera ainda tá saindo do trabalho.',
  'Hoje ninguém volta pra marcar, é só toque de primeira.',
  'Goleiro bom não se troca, se clona no sorteio.',
  'Quem não veio hoje já perdeu o status de titular.',
  'O verdadeiro terceiro tempo começa quando a cerveja chega.',
  'O chute foi tão forte que assustou o pombo no telhado.',
  'Se correr muito nos cinco primeiros minutos, já era.',
  'Chuteira nova na área, mas o futebol continua o mesmo.',
  'Goleiro reclamando da barreira antes mesmo do chute.',
  'Esse time no papel é seleção, em campo é outra história.',
  'Senti a posterior só de amarrar o cadarço da chuteira.',
  'Quem chega atrasado já entra devendo a primeira rodada.',
  'Sorteio sem reclamação não é pelada de verdade.',
  'Passe de três dedos que foi parar na lateral oposta.',
  'O artilheiro da resenha já garantiu o lugar na mesa.',
  'Hoje o joelho tá pedindo gelo antes mesmo do apito.',
  'Caiu no grupo da morte e nem começou a partida ainda.',
  'A bola bateu na canela e o cara pediu assistência.',
  'Goleiro fixo é patrimônio tombado da nossa pelada.',
  'Se o juiz não apita, a gente resolve na mesa do bar.',
  'Domínio de bola nível profissional, só que ao contrário.',
  'O famoso craque de treino que some na hora do jogo.',
  'Atraso justificado com trânsito que nem existia hoje.',
  'Time desequilibrado é culpa exclusiva do sorteio cego.',
  'A tática de hoje é tocar pro artilheiro e torcer.',
  'Aquecimento oficial é dar três piques e pedir água.',
  'Quem paga a rodada hoje é quem perdeu o gol sem goleiro.',
  'Fôlego de gato para noventa minutos de pura correria.',
  'Mais importante que a vitória é a resenha pós-jogo.',
] as const;

export function HomeTagline() {
  // Sorteio no client, depois do mount: no servidor não existe aleatoriedade
  // sem quebrar a hidratação. Date.now() como semente, como no resto do app.
  // O fade-in cobre a troca — e a splash ainda está na frente nesse momento.
  const [phrase, setPhrase] = useState<string | null>(null);

  useEffect(() => {
    setPhrase(PHRASES[Date.now() % PHRASES.length]!);
  }, []);

  return (
    <p
      className={cn(
        'min-h-5 max-w-xs text-sm text-ink-soft transition-opacity duration-500',
        phrase ? 'opacity-100' : 'opacity-0',
      )}
    >
      {phrase ? `— ${phrase}` : ' '}
    </p>
  );
}

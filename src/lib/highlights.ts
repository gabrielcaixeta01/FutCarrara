/**
 * As cartas da tela de destaques. Lista estática editada à mão no código,
 * no mesmo espírito do `roster.ts` — adicionar cartinha nova é adicionar
 * uma entrada aqui (e a figurinha em /public, em webp).
 *
 * O rating NÃO é declarado: é a média dos seis atributos (`ratingOf`).
 * Mexeu num stat, o overall e o tier da moldura acompanham sozinhos.
 */

export interface HighlightPlayer {
  id: string;
  name: string;
  role: string;
  foot: string;
  image?: string;
  imageAlt?: string;
  pace: number;
  shot: number;
  pass: number;
  dribble: number;
  defense: number;
  physical: number;
  /** Gradiente de fundo da carta (classes from/via/to do Tailwind). */
  accent: string;
  /** Versões especiais declaradas à mão. Sem tier, a régua do rating decide
      (bronze até 64, prata até 74, ouro dali pra cima — ver HighlightCard). */
  tier?: 'icon' | 'totw' | 'goat' | 'wedding';
}

/** Rating = média simples dos seis atributos, arredondada. */
export function ratingOf(player: HighlightPlayer): number {
  const sum =
    player.pace +
    player.shot +
    player.pass +
    player.dribble +
    player.defense +
    player.physical;
  return Math.round(sum / 6);
}

export const HIGHLIGHTS: HighlightPlayer[] = [
  {
    id: 'destaque-carrara-casado',
    name: 'Carrara Casado',
    role: 'NOIVO',
    foot: 'R',
    image: '/CarraraCasado.webp',
    imageAlt: 'Carrara de terno no dia do casamento',
    pace: 99,
    shot: 99,
    pass: 99,
    dribble: 98,
    defense: 99,
    physical: 99,
    accent: 'from-[#fdfaf3] via-[#e9f3ef] to-[#a9dcd3]',
    tier: 'wedding',
  },
  {
    id: 'destaque-thiago-minhoca',
    name: 'Thiago Minhoca',
    role: 'PISO',
    foot: 'R',
    image: '/ThiagoMinhoca.webp',
    imageAlt: 'Thiago fazendo a minhoca no chão da festa de casamento',
    pace: 41,
    shot: 70,
    pass: 72,
    dribble: 99,
    defense: 30,
    physical: 96,
    accent: 'from-emerald-200/40 via-teal-700/22 to-stone-950/45',
  },
  {
    id: 'destaque-caixeta',
    name: 'Caixeta',
    role: 'MEI',
    foot: 'R',
    image: '/Caixeta.webp',
    imageAlt: 'Caixeta',
    pace: 80,
    shot: 84,
    pass: 85,
    dribble: 83,
    defense: 78,
    physical: 82,
    accent: 'from-yellow-100/50 via-amber-500/18 to-stone-950/40',
  },
  {
    id: 'destaque-1',
    name: 'Carrara Ditador',
    role: 'ST',
    foot: 'R',
    image: '/CarraraDitador.webp',
    imageAlt: 'Carrara em uniforme militar',
    pace: 77,
    shot: 92,
    pass: 75,
    dribble: 30,
    defense: 55,
    physical: 79,
    accent: 'from-[#fbf5e4] via-[#f0e3c2] to-[#cfae72]',
    tier: 'icon',
  },
  {
    id: 'destaque-2',
    name: 'Aquino',
    role: 'Error',
    foot: 'R',
    image: '/Aquino.webp',
    imageAlt: 'Aquino magro.',
    pace: 2,
    shot: 77,
    pass: 56,
    dribble: 3,
    defense: 40,
    physical: 32,
    accent: 'from-orange-300/45 via-amber-700/22 to-stone-900/40',
  },
  {
    id: 'destaque-3',
    name: 'Aquino Ressaca',
    role: 'MEI',
    foot: 'R',
    image: '/AquinoRessaca.webp',
    imageAlt: 'Aquino Ressaca',
    pace: 60,
    shot: 88,
    pass: 65,
    dribble: 21,
    defense: 40,
    physical: 12,
    accent: 'from-[#26241d] via-[#171512] to-[#070605]',
    tier: 'totw',
  },
  {
    id: 'destaque-hungry-aquino',
    name: 'Hungry Aquino',
    role: 'FOME',
    foot: 'R',
    image: '/HungryAquino.webp',
    imageAlt: 'Aquino sem camisa, comendo um lanche e olhando o celular',
    pace: 6,
    shot: 58,
    pass: 12,
    dribble: 9,
    defense: 94,
    physical: 97,
    accent: 'from-orange-200/45 via-red-700/22 to-stone-950/45',
  },
  {
    id: 'destaque-4',
    name: 'Nenzim',
    role: 'VOL',
    foot: 'R',
    image: '/Nenzim.webp',
    imageAlt: 'Nenzim.',
    pace: 85,
    shot: 70,
    pass: 89,
    dribble: 85,
    defense: 78,
    physical: 79,
    accent: 'from-yellow-100/55 via-amber-400/18 to-orange-950/35',
  },
  {
    id: 'destaque-5',
    name: 'Safaad',
    role: 'ZAG',
    foot: 'R',
    image: '/Safaad.webp',
    imageAlt: 'Safaad.',
    pace: 75,
    shot: 10,
    pass: 89,
    dribble: 88,
    defense: 91,
    physical: 78,
    accent: 'from-slate-100/50 via-sky-400/16 to-indigo-950/38',
  },
  {
    id: 'destaque-6',
    name: 'Cauê Ditador',
    role: 'CAM',
    foot: 'R',
    image: '/CaueDitador.webp',
    imageAlt: 'Cauê em uniforme militar',
    pace: 75,
    shot: 70,
    pass: 89,
    dribble: 85,
    defense: 78,
    physical: 77,
    accent: 'from-stone-200/45 via-lime-900/22 to-green-950/40',
  },
];

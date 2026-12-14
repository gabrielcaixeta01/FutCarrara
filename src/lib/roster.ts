/**
 * O elenco. Fonte única de verdade, editada só aqui no código.
 *
 * O app NÃO edita elenco: a tela /elenco é de leitura e não existe persistência
 * de jogador. Pra mudar nível, aposentar alguém ou adicionar gente nova, mexa
 * na lista abaixo e faça deploy. Ver CLAUDE.md → "Fora de escopo".
 *
 * - `skill`: 0–5 em passos de 0.5. Ver o glossário no CLAUDE.md.
 * - `active: false` = aposentado. Fica no elenco, some do sorteio.
 */
import type { CardStats, Player, Skill } from '@/types';
import { normalizeText } from '@/lib/utils';

/** Nome do grupo. Vai no cabeçalho do texto do WhatsApp. */
export const GROUP_NAME = 'Futebol Carrara';

/**
 * id estável derivado do nome: "Carrara Irmão" → "carrara-irmao".
 * Estável importa: é a key do React e o id que o sorteio carrega. Nome novo =
 * id novo, e isso é aceitável porque nada guarda id entre sessões.
 */
function slug(name: string): string {
  return normalizeText(name)
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

const PLAYERS: Array<{
  name: string;
  skill: Skill;
  active: boolean;
  photo?: string;
  stats?: CardStats;
}> = [
  { name: 'Jaques', skill: 5, active: true },
  { name: 'Luis H', skill: 5, active: true },
  { name: 'Diego S', skill: 5, active: true },
  { name: 'Thiago M', skill: 5, active: true },
  { name: 'Carrara', skill: 5, active: true },
  {
    name: 'Nenzin',
    skill: 4.5,
    active: true,
    photo: '/players/nenzin.webp',
    stats: {
      pace: 85,
      shot: 70,
      pass: 89,
      dribble: 85,
      defense: 78,
      physical: 79,
    },
  },
  { name: 'Léo', skill: 4.5, active: true },
  { name: 'PZ', skill: 4.5, active: true },
  { name: 'Pedro T(Bolt)', skill: 4, active: true },
  { name: 'Caland', skill: 4, active: true },
  { name: 'Érico', skill: 4, active: true },
  { name: 'JP', skill: 4, active: true },
  { name: 'Cauê', skill: 4, active: true },
  { name: 'Carone', skill: 4, active: true },
  {
    name: 'Caixeta',
    skill: 4,
    active: true,
    photo: '/players/caixeta.webp',
    stats: {
      pace: 80,
      shot: 84,
      pass: 85,
      dribble: 83,
      defense: 78,
      physical: 82,
    },
  },
  { name: 'Paim', skill: 3.5, active: true },
  { name: 'Lyra', skill: 3.5, active: true },
  { name: 'Igor', skill: 3.5, active: true },
  { name: 'José Renato', skill: 3.5, active: true },
  { name: 'Joao M', skill: 3.5, active: true },
  { name: 'Tom', skill: 3.5, active: true },
  { name: 'GB', skill: 3.5, active: true },
  { name: 'Portugal', skill: 3.5, active: true },
  { name: 'Pedro A', skill: 3.5, active: true },
  { name: 'Cristiano', skill: 3.5, active: true },
  { name: 'Felipe Fidalgo', skill: 3.5, active: true },
  { name: 'Trento', skill: 3.5, active: true },
  {
    name: 'Saad',
    skill: 3,
    active: true,
    photo: '/players/saad.webp',
    stats: {
      pace: 75,
      shot: 10,
      pass: 89,
      dribble: 88,
      defense: 91,
      physical: 78,
    },
  },
  { name: 'Paulo Ricco', skill: 3, active: true },
  { name: 'Adriano', skill: 3, active: true },
  { name: 'Serra', skill: 3, active: true },
  { name: 'Nicholas', skill: 3, active: true },
  { name: 'Marcelo', skill: 3, active: true },
  { name: 'Guilherme Galo', skill: 2.5, active: true },
  {
    name: 'Aquino',
    skill: 2.5,
    active: true,
    photo: '/players/aquino.webp',
    stats: {
      pace: 2,
      shot: 77,
      pass: 56,
      dribble: 3,
      defense: 40,
      physical: 32,
    },
  },
  { name: 'Samuca', skill: 2.5, active: true },
  { name: 'Max', skill: 2.5, active: true },
  { name: 'Gadelha', skill: 2.5, active: true },
  { name: 'Dan', skill: 2, active: true },
  { name: 'Lucas Aquino', skill: 2, active: true },
  { name: 'Paulo Bluetooth', skill: 2, active: true },
  { name: 'Vitor Mello', skill: 1, active: true },
  { name: 'Hansen', skill: 4.5, active: false },
  { name: 'PH', skill: 4, active: false },
  { name: 'Diego G', skill: 3.5, active: false },
  { name: 'Dp', skill: 3, active: false },
  { name: 'Titcho', skill: 2.5, active: false },
  { name: 'Carrara Pai', skill: 2, active: false },
  { name: 'Carrara Irmão', skill: 1, active: false },
  { name: 'Enzo Pompeu', skill: 0, active: false },
];

export const ROSTER: readonly Player[] = PLAYERS.map((p) => ({
  id: slug(p.name),
  name: p.name,
  skill: p.skill,
  active: p.active,
  ...(p.photo ? { photo: p.photo } : {}),
  ...(p.stats ? { stats: p.stats } : {}),
}));

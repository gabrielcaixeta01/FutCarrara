/**
 * O elenco. Fonte única de verdade, editada só aqui no código.
 *
 * O app NÃO edita elenco: a tela /elenco é de leitura e não existe persistência
 * de jogador. Pra mudar nível, aposentar alguém ou adicionar gente nova, mexa
 * na lista abaixo e faça deploy. Ver CLAUDE.md → "Fora de escopo".
 *
 * - `skill`: 0–5 em passos de 0.5. Ver o glossário no CLAUDE.md.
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
  photo?: string;
  stats?: CardStats;
}> = [
  {
    name: 'Diego S',
    skill: 5,
    stats: {
      pace: 90,
      shot: 90,
      pass: 90,
      dribble: 90,
      defense: 90,
      physical: 90,
    },
  },
  {
    name: 'Luis H',
    skill: 5,
    stats: {
      pace: 86,
      shot: 92,
      pass: 91,
      dribble: 84,
      defense: 90,
      physical: 87,
    },
  },
  {
    name: 'Thiago M',
    skill: 5,
    stats: {
      pace: 89,
      shot: 89,
      pass: 88,
      dribble: 85,
      defense: 91,
      physical: 92,
    },
  },
  {
    name: 'Carrara',
    skill: 4.5,
    stats: {
      pace: 88,
      shot: 90,
      pass: 75,
      dribble: 71,
      defense: 77,
      physical: 90,
    },
  },
  {
    name: 'Jaques',
    skill: 4.5,
    stats: {
      pace: 85,
      shot: 92,
      pass: 91,
      dribble: 89,
      defense: 93,
      physical: 84,
    },
  },
  {
    name: 'Nenzin',
    skill: 4.5,
    photo: '/players/nenzin.webp',
    stats: {
      pace: 87,
      shot: 79,
      pass: 91,
      dribble: 90,
      defense: 88,
      physical: 87,
    },
  },
  {
    name: 'PZ',
    skill: 4.5,
    stats: {
      pace: 77,
      shot: 86,
      pass: 92,
      dribble: 82,
      defense: 78,
      physical: 80,
    },
  },
  {
    name: 'Caixeta',
    skill: 4,
    photo: '/players/caixeta.webp',
    stats: {
      pace: 80,
      shot: 88,
      pass: 88,
      dribble: 75,
      defense: 89,
      physical: 85,
    },
  },
  {
    name: 'Carone',
    skill: 4,
    stats: {
      pace: 91,
      shot: 80,
      pass: 78,
      dribble: 82,
      defense: 81,
      physical: 89,
    },
  },
  {
    name: 'Cauê',
    skill: 4,
    stats: {
      pace: 82,
      shot: 80,
      pass: 88,
      dribble: 85,
      defense: 81,
      physical: 85,
    },
  },
  {
    name: 'JP',
    skill: 4,
    stats: {
      pace: 85,
      shot: 84,
      pass: 83,
      dribble: 77,
      defense: 89,
      physical: 83,
    },
  },
  {
    name: 'Léo',
    skill: 4,
    stats: {
      pace: 86,
      shot: 82,
      pass: 89,
      dribble: 86,
      defense: 88,
      physical: 85,
    },
  },
  {
    name: 'Pedro T(Bolt)',
    skill: 4,
    stats: {
      pace: 90,
      shot: 77,
      pass: 75,
      dribble: 78,
      defense: 88,
      physical: 92,
    },
  },
  {
    name: 'Saad',
    skill: 4,
    photo: '/players/saad.webp',
    stats: {
      pace: 80,
      shot: 76,
      pass: 89,
      dribble: 91,
      defense: 91,
      physical: 77,
    },
  },
  {
    name: 'Érico',
    skill: 4,
    stats: {
      pace: 90,
      shot: 85,
      pass: 80,
      dribble: 84,
      defense: 83,
      physical: 88,
    },
  },
  {
    name: 'Hansen',
    skill: 4,
    stats: {
      pace: 77,
      shot: 80,
      pass: 86,
      dribble: 83,
      defense: 79,
      physical: 86,
    },
  },
  {
    name: 'PH',
    skill: 4,
    stats: {
      pace: 80,
      shot: 88,
      pass: 87,
      dribble: 89,
      defense: 73,
      physical: 89,
    },
  },
  {
    name: 'Caland',
    skill: 3.5,
    stats: {
      pace: 70,
      shot: 90,
      pass: 88,
      dribble: 85,
      defense: 66,
      physical: 72,
    },
  },
  {
    name: 'Cristiano',
    skill: 3.5,
    stats: {
      pace: 78,
      shot: 78,
      pass: 78,
      dribble: 78,
      defense: 78,
      physical: 78,
    },
  },
  {
    name: 'Felipe Fidalgo',
    skill: 3.5,
    stats: {
      pace: 72,
      shot: 71,
      pass: 78,
      dribble: 73,
      defense: 69,
      physical: 75,
    },
  },
  {
    name: 'GB',
    skill: 3.5,
    stats: {
      pace: 69,
      shot: 80,
      pass: 79,
      dribble: 75,
      defense: 78,
      physical: 81,
    },
  },
  {
    name: 'Igor',
    skill: 3.5,
    stats: {
      pace: 85,
      shot: 78,
      pass: 81,
      dribble: 70,
      defense: 75,
      physical: 88,
    },
  },
  {
    name: 'Joao M',
    skill: 3.5,
    stats: {
      pace: 73,
      shot: 83,
      pass: 78,
      dribble: 76,
      defense: 73,
      physical: 78,
    },
  },
  {
    name: 'José Renato',
    skill: 3.5,
    stats: {
      pace: 78,
      shot: 77,
      pass: 78,
      dribble: 74,
      defense: 72,
      physical: 75,
    },
  },
  {
    name: 'Lyra',
    skill: 3.5,
    stats: {
      pace: 79,
      shot: 75,
      pass: 75,
      dribble: 73,
      defense: 78,
      physical: 78,
    },
  },
  {
    name: 'Paim',
    skill: 3.5,
    stats: {
      pace: 75,
      shot: 72,
      pass: 88,
      dribble: 76,
      defense: 75,
      physical: 77,
    },
  },
  {
    name: 'Portugal',
    skill: 3.5,
    stats: {
      pace: 76,
      shot: 74,
      pass: 81,
      dribble: 76,
      defense: 76,
      physical: 80,
    },
  },
  {
    name: 'Tom',
    skill: 3.5,
    stats: {
      pace: 82,
      shot: 84,
      pass: 78,
      dribble: 80,
      defense: 75,
      physical: 77,
    },
  },
  {
    name: 'Trento',
    skill: 3.5,
    stats: {
      pace: 75,
      shot: 82,
      pass: 78,
      dribble: 76,
      defense: 73,
      physical: 77,
    },
  },
  {
    name: 'Diego G',
    skill: 3.5,
    stats: {
      pace: 85,
      shot: 77,
      pass: 75,
      dribble: 84,
      defense: 76,
      physical: 80,
    },
  },
  {
    name: 'Adriano',
    skill: 3,
    stats: {
      pace: 78,
      shot: 74,
      pass: 71,
      dribble: 70,
      defense: 87,
      physical: 95,
    },
  },
  {
    name: 'Marcelo',
    skill: 3,
    stats: {
      pace: 74,
      shot: 70,
      pass: 71,
      dribble: 69,
      defense: 78,
      physical: 79,
    },
  },
  {
    name: 'Nicholas',
    skill: 3,
    stats: {
      pace: 77,
      shot: 74,
      pass: 80,
      dribble: 76,
      defense: 81,
      physical: 82,
    },
  },
  {
    name: 'Paulo Ricco',
    skill: 3,
    stats: {
      pace: 77,
      shot: 74,
      pass: 72,
      dribble: 70,
      defense: 77,
      physical: 80,
    },
  },
  {
    name: 'Pedro A',
    skill: 3,
    stats: {
      pace: 79,
      shot: 78,
      pass: 76,
      dribble: 73,
      defense: 77,
      physical: 81,
    },
  },
  {
    name: 'Serra',
    skill: 3,
    stats: {
      pace: 77,
      shot: 71,
      pass: 76,
      dribble: 75,
      defense: 78,
      physical: 79,
    },
  },
  {
    name: 'Dp',
    skill: 3,
    stats: {
      pace: 75,
      shot: 74,
      pass: 72,
      dribble: 77,
      defense: 81,
      physical: 80,
    },
  },
  {
    name: 'Gadelha',
    skill: 2.5,
    stats: {
      pace: 70,
      shot: 70,
      pass: 70,
      dribble: 70,
      defense: 70,
      physical: 70,
    },
  },
  {
    name: 'Guilherme Galo',
    skill: 2.5,
    stats: {
      pace: 77,
      shot: 72,
      pass: 73,
      dribble: 66,
      defense: 88,
      physical: 91,
    },
  },
  {
    name: 'Max',
    skill: 2.5,
    stats: {
      pace: 70,
      shot: 70,
      pass: 70,
      dribble: 70,
      defense: 70,
      physical: 70,
    },
  },
  {
    name: 'Samuca',
    skill: 2.5,
    stats: {
      pace: 74,
      shot: 72,
      pass: 75,
      dribble: 70,
      defense: 72,
      physical: 75,
    },
  },
  {
    name: 'Titcho',
    skill: 2.5,
    stats: {
      pace: 70,
      shot: 70,
      pass: 70,
      dribble: 70,
      defense: 70,
      physical: 70,
    },
  },
  {
    name: 'Aquino',
    skill: 2,
    photo: '/players/aquino.webp',
    stats: {
      pace: 62,
      shot: 77,
      pass: 65,
      dribble: 55,
      defense: 67,
      physical: 60,
    },
  },
  {
    name: 'Dan',
    skill: 2,
    stats: {
      pace: 66,
      shot: 66,
      pass: 66,
      dribble: 66,
      defense: 66,
      physical: 66,
    },
  },
  {
    name: 'Lucas Aquino',
    skill: 2,
    stats: {
      pace: 70,
      shot: 62,
      pass: 63,
      dribble: 60,
      defense: 73,
      physical: 76,
    },
  },
  {
    name: 'Paulo Bluetooth',
    skill: 2,
    stats: {
      pace: 66,
      shot: 67,
      pass: 75,
      dribble: 63,
      defense: 70,
      physical: 72,
    },
  },
  {
    name: 'Carrara Pai',
    skill: 2,
    stats: {
      pace: 66,
      shot: 62,
      pass: 71,
      dribble: 62,
      defense: 75,
      physical: 62,
    },
  },
  {
    name: 'Vitor Mello',
    skill: 1,
    stats: {
      pace: 60,
      shot: 75,
      pass: 81,
      dribble: 62,
      defense: 64,
      physical: 66,
    },
  },
  {
    name: 'Carrara Irmão',
    skill: 1,
    stats: {
      pace: 67,
      shot: 62,
      pass: 69,
      dribble: 60,
      defense: 78,
      physical: 84,
    },
  },
  {
    name: 'Enzo Pompeu',
    skill: 1,
    stats: {
      pace: 60,
      shot: 59,
      pass: 51,
      dribble: 50,
      defense: 62,
      physical: 75,
    },
  },
];

export const ROSTER: readonly Player[] = PLAYERS.map((p) => ({
  id: slug(p.name),
  name: p.name,
  skill: p.skill,
  ...(p.photo ? { photo: p.photo } : {}),
  ...(p.stats ? { stats: p.stats } : {}),
}));

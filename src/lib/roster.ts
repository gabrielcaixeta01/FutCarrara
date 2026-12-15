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
  /** Fora do sorteio e no fim do elenco; omitido = em atividade. */
  active?: boolean;
  photo?: string;
  stats?: CardStats;
}> = [
  {
    name: 'Diego Silva',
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
    name: 'Luis Henrique',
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
    name: 'Pedro Carrara',
    skill: 4,
    stats: {
      pace: 88,
      shot: 90,
      pass: 85,
      dribble: 77,
      defense: 79,
      physical: 90,
    },
  },
  {
    name: 'Jaques',
    skill: 5,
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
    name: 'Nenzin (JR)',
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
    name: 'Pedro Zorron (PZ)',
    skill: 4.5,
    stats: {
      pace: 85,
      shot: 86,
      pass: 94,
      dribble: 87,
      defense: 84,
      physical: 84,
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
    name: 'Léo Koressawa',
    skill: 4.5,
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
    name: 'Pedro T (Bolt)',
    skill: 4.5,
    stats: {
      pace: 90,
      shot: 82,
      pass: 80,
      dribble: 82,
      defense: 88,
      physical: 92,
    },
  },
  {
    name: 'Saad',
    skill: 4,
    photo: '/players/saad.webp',
    stats: {
      pace: 84,
      shot: 79,
      pass: 89,
      dribble: 91,
      defense: 91,
      physical: 82,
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
    name: 'Vitor Veloso',
    skill: 4.5,
    stats: {
      pace: 90,
      shot: 85,
      pass: 82,
      dribble: 82,
      defense: 87,
      physical: 88,
    },
  },
  {
    name: 'Gustavo Meloni',
    skill: 3,
    stats: {
      pace: 80,
      shot: 77,
      pass: 82,
      dribble: 75,
      defense: 76,
      physical: 78,
    },
  },
  {
    name: 'Patu',
    skill: 3.5,
    stats: {
      pace: 87,
      shot: 82,
      pass: 76,
      dribble: 80,
      defense: 76,
      physical: 80,
    },
  },
  {
    name: 'Hansen',
    active: false,
    skill: 3.5,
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
    active: false,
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
      pace: 71,
      shot: 92,
      pass: 90,
      dribble: 87,
      defense: 67,
      physical: 74,
    },
  },
  {
    name: 'Cristiano',
    skill: 3.5,
    stats: {
      pace: 81,
      shot: 80,
      pass: 80,
      dribble: 80,
      defense: 80,
      physical: 80,
    },
  },
  {
    name: 'Felipe Fidalgo',
    skill: 3,
    stats: {
      pace: 77,
      shot: 76,
      pass: 79,
      dribble: 77,
      defense: 74,
      physical: 78,
    },
  },
  {
    name: 'GB',
    skill: 3.5,
    stats: {
      pace: 72,
      shot: 77,
      pass: 80,
      dribble: 75,
      defense: 77,
      physical: 82,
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
    name: 'Joao M (Boca Juniors)',
    skill: 2.5,
    stats: {
      pace: 76,
      shot: 83,
      pass: 81,
      dribble: 79,
      defense: 75,
      physical: 83,
    },
  },
  {
    name: 'José Renato',
    skill: 3,
    stats: {
      pace: 84,
      shot: 83,
      pass: 84,
      dribble: 79,
      defense: 75,
      physical: 80,
    },
  },
  {
    name: 'Vitor Coura (Lyra)',
    skill: 3,
    stats: {
      pace: 82,
      shot: 77,
      pass: 77,
      dribble: 75,
      defense: 80,
      physical: 80,
    },
  },
  {
    name: 'Paim',
    skill: 3.5,
    stats: {
      pace: 78,
      shot: 75,
      pass: 91,
      dribble: 79,
      defense: 78,
      physical: 80,
    },
  },
  {
    name: 'Portuga',
    skill: 2.5,
    stats: {
      pace: 80,
      shot: 77,
      pass: 83,
      dribble: 76,
      defense: 79,
      physical: 80,
    },
  },
  {
    name: 'Tom',
    skill: 3.5,
    stats: {
      pace: 83,
      shot: 85,
      pass: 79,
      dribble: 81,
      defense: 75,
      physical: 78,
    },
  },
  {
    name: 'Trento',
    skill: 3.5,
    stats: {
      pace: 78,
      shot: 86,
      pass: 82,
      dribble: 79,
      defense: 76,
      physical: 80,
    },
  },
  {
    name: 'Diego Gontijo',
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
      pace: 76,
      shot: 75,
      pass: 76,
      dribble: 70,
      defense: 83,
      physical: 84,
    },
  },
  {
    name: 'Nicholas (Tchola)',
    skill: 3,
    stats: {
      pace: 77,
      shot: 75,
      pass: 80,
      dribble: 76,
      defense: 79,
      physical: 80,
    },
  },
  {
    name: 'Paulo Ricco',
    skill: 3,
    stats: {
      pace: 81,
      shot: 77,
      pass: 75,
      dribble: 73,
      defense: 81,
      physical: 84,
    },
  },
  {
    name: 'Pedro Andrade',
    skill: 2.5,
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
      pace: 80,
      shot: 73,
      pass: 78,
      dribble: 77,
      defense: 81,
      physical: 82,
    },
  },
  {
    name: 'DP',
    active: false,
    skill: 2,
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
    skill: 1.5,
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
    skill: 1.5,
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
    skill: 1.5,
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
    active: true,
    skill: 1.5,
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
    skill: 0.5,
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
    skill: 0.5,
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
    skill: 0.5,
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
    name: 'Paulo Boechat',
    skill: 1,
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
    name: 'Father Carrara',
    active: false,
    skill: 0.5,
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
    active: false,
    skill: 1.5,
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
    active: false,
    skill: 0.5,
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
  active: p.active ?? true,
  ...(p.photo ? { photo: p.photo } : {}),
  ...(p.stats ? { stats: p.stats } : {}),
}));

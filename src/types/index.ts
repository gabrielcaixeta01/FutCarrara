export type Skill =
  | 0
  | 0.5
  | 1
  | 1.5
  | 2
  | 2.5
  | 3
  | 3.5
  | 4
  | 4.5
  | 5;

/** Todos os valores de skill, do mais alto pro mais baixo. */
export const SKILL_VALUES: Skill[] = [5, 4.5, 4, 3.5, 3, 2.5, 2, 1.5, 1, 0.5, 0];

/** Os seis atributos de uma carta (0–99). Não têm relação direta com `skill`. */
export interface CardStats {
  pace: number;
  shot: number;
  pass: number;
  dribble: number;
  defense: number;
  physical: number;
}

export interface Player {
  id: string;
  name: string;
  skill: Skill;
  /** Foto da carta, caminho em /public (webp). */
  photo?: string;
  /** Atributos declarados à mão. Sem isso, a carta deriva do skill. */
  stats?: CardStats;
  /** Aposentado: continua no elenco, mas não aparece no sorteio. */
  active: boolean;
  /** Visitante do sorteio de hoje. Só estado de tela; não existe no elenco. */
  guest?: true;
  /** Lesionado: só sinalização na tela. */
  injured?: true;
}

/** Um time já sorteado, pronto pra exibição. */
export interface Team {
  players: Player[];
  /** Soma dos skills. Usada pra balancear. */
  total: number;
  /** Média dos skills, arredondada a 2 casas. */
  avg: number;
}

export interface DrawResult {
  teams: Team[];
  seed: number;
  /** max(total) - min(total). 0 = perfeito. Só compara direito times do mesmo tamanho. */
  spread: number;
  /** max(média) - min(média), 2 casas. O número honesto quando os times têm tamanhos diferentes. */
  avgSpread: number;
  /** Índices dos 2 times que começam. Só quando numTeams >= 3. */
  starters?: [number, number];
  /** Índice do próximo time a entrar — o 3º da mesma ordem que define os starters. */
  next?: number;
  /** Seed usada para sortear os starters. Presente sempre que starters existir. */
  starterSeed?: number;
  /** Regras usadas no sorteio, quando houve alguma. Re-sortear repassa adiante. */
  rules?: DrawRules;
}

/**
 * Regras do sorteio, em pares de ids. Valem antes do sorteio; o resultado
 * continua sem edição manual. Par com id fora do pool é ignorado.
 */
export interface DrawRules {
  /** Cada par cai no mesmo time. Encadeia: [a,b] e [b,c] juntam os três. */
  together: Array<[string, string]>;
  /** Cada par cai em times diferentes. */
  apart: Array<[string, string]>;
}

/**
 * Arranjo possível para N confirmados: um tamanho por time.
 * Todo mundo joga — `sizes` sempre soma N. Times podem ficar desiguais em um
 * jogador (17 → `[6, 6, 5]`).
 */
export interface Format {
  numTeams: number;
  sizes: number[];
}

/**
 * As notícias de `/noticias`. Lista estática, escrita à mão: a mais nova em
 * cima. Publicar = editar aqui e fazer deploy.
 */
export interface NewsItem {
  id: string;
  /** Editoria, em cima do título. */
  tag: string;
  title: string;
  body: string;
  /** Capa, caminho em /public (proporção 2:1). */
  cover: string;
}

export const NEWS: readonly NewsItem[] = [
  {
    id: 'ultimo-fut-2026',
    cover: '/capas/temporada.svg',
    tag: 'Temporada',
    title: 'Sábado deve ser o último fut do ano',
    body: 'O fut deste sábado, 19/12, é o provável último da temporada. Tem jogador querendo mostrar serviço pra melhorar os atributos da cartinha e começar bem o ano que vem.',
  },
  {
    id: 'portuga-cartinha',
    cover: '/capas/cartinha.svg',
    tag: 'Polêmica',
    title: 'Portuga se revolta com a cartinha',
    body: '“Eu não sou jogador da mesma prateleira do Galo”, disparou o jogador, que pediu à diretoria pra subirem seu overall.',
  },
  {
    id: 'nenzin-solteiro',
    cover: '/capas/mercado.svg',
    tag: 'Mercado',
    title: 'Nenzin solteiro e livre no mercado',
    body: 'O jogador agora está solto e se prepara nas nights. Vem um futuro clube por aí? Ou vai seguir jogando em vários times de vez em quando?',
  },
  {
    id: 'saad-diego-retorno',
    cover: '/capas/retorno.svg',
    tag: 'De volta',
    title: 'Saad e Diego retornam aos campos',
    body: 'Depois de passarem por cirurgias durante a temporada, os jogadores já voltaram aos trabalhos pensando em 2027.',
  },
  {
    id: 'aquino-mounjaro',
    cover: '/capas/medico.svg',
    tag: 'Departamento médico',
    title: 'Aquino começa o Mounjaro',
    body: 'O jogador, que antes beirava a obesidade, quer dar a volta por cima e chegar em forma pro carnaval de 2027.',
  },
  {
    id: 'carrara-casamento',
    cover: '/capas/casamento.svg',
    tag: 'Sociedade',
    title: 'Carrara se casa',
    body: 'Em casamento privativo, com amigos e família, o CFO multimilionário da Voga se casa com a única pessoa que aguenta ele.',
  },
];

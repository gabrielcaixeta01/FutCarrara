# CLAUDE.md

Contexto do projeto para o Claude Code. Leia antes de qualquer alteração.

## O que é

App de sorteio de times de futebol. Single-user (só o admin opera), offline-first, sem backend. Ver `README.md` para o escopo completo.

## Comandos

```bash
npm run dev      # dev server
npm test         # vitest (roda em watch)
npm run test:run # vitest single run
npm run test:e2e # smoke do fluxo no navegador (rode npm run build antes)
npm run typecheck
npm run lint
npm run build    # static export → ./out
```

## Arquitetura

Camadas, sem vazamento entre elas:

1. **`src/lib/balance.ts`** — lógica de sorteio. Funções **puras**. Sem React, sem `localStorage`, sem `Date.now()` implícito, sem `Math.random()` direto. A seed entra como parâmetro. É o coração do app e é o único lugar com cobertura de teste obrigatória.
2. **`src/lib/roster.ts`** — o elenco. Lista **estática**, editada à mão no código. Não vem de storage, não é editável pelo app. É a fonte única de verdade dos jogadores; cada um pode ter `photo` e `stats` (atributos) opcionais.
3. **`src/lib/cards.ts`** — as cartas dos jogadores. Não há lista de cartas: cada jogador do `roster.ts` tem a sua, derivada dele. `statsOf()` pega os atributos declarados ou os deriva do `skill`; `ratingOf()`/`overallOf()` tiram a média dos seis atributos (mexer num stat move o overall); `tierOf()` dá a moldura. Régua: bronze inferior ≤ 68, bronze superior ≤ 75, prata inferior ≤ 79, prata superior ≤ 81, ouro inferior ≤ 85, ouro superior acima. As notícias de `/noticias` são uma lista estática em `lib/news.ts`, escrita à mão, com uma capa cada (`public/capas/`); a página tomou o lugar do Álbum a pedido do dono.
4. **`src/lib/parseList.ts`** — casa a lista de confirmados colada do WhatsApp contra o elenco. Função pura, sem storage e sem React: devolve reconhecidos, ambíguos e não identificados, e quem decide o que fazer é a UI (`components/sorteio/PasteList.tsx`).
5. **`src/lib/reveal.ts`** — `revealOrder(result)`: ordem de revelação do pacotinho, pura e seedada por `result.seed`. Não segue skill nem overall; a última carta de cada time é aleatória dentro da ordem seedada.
6. **`src/lib/storage.ts`** — único lugar que toca storage do navegador. Hoje só `sessionStorage`, para dados transitórios: o resultado de `/sorteio` até `/resultado`, a seleção em andamento (com as regras; sobrevive a reload, morre ao fechar o app) e a marca de "revelação já vista" por seed. **Nada do usuário é persistido além da sessão.**
7. **`src/app/` + `src/components/`** — UI. Não implementa regra de negócio; só chama `lib`.

## Regras invioláveis

- **`balance.ts` não importa nada.** Nenhum módulo do projeto, nenhuma lib externa. Se precisar de aleatoriedade, use o `mulberry32` local com a seed recebida. Isso garante que o sorteio seja reproduzível a partir da seed.
- **Aleatoriedade sempre seedada.** Nunca `Math.random()` dentro de `lib/`. Componentes podem gerar a seed inicial (`Date.now()`), mas passam pra baixo.
- **Skill é `0` a `5` em passos de `0.5`** (11 valores). Não vira contínuo, não vira "média de votos". O meio ponto fica dentro do nível (sem marca na tela), não é um nível novo: o **nível base** (`Level`, 0–5 inteiro) é que nomeia e agrupa. Ver `lib/levels.ts`.
- **`selecionados === soma(sizes)`.** Sempre. Todo confirmado joga: o sorteio lança erro se não bater e a UI só oferece arranjos que fecham. Times podem ter tamanhos diferentes em um jogador (17 → `6-6-5`), nunca sobra gente de fora.
- **Sem `any`.** TypeScript em strict mode.
- **Não adicione dependência sem necessidade.** Especialmente: nada de state manager (Redux/Zustand/Jotai), nada de fetch lib, nada de date lib. O app não tem servidor nem datas.

## Convenções

- Componentes: `PascalCase.tsx`. Um componente por arquivo, export nomeado.
- Hooks: `useAlgumaCoisa.ts`.
- Utilitários: `camelCase.ts`, funções puras exportadas nomeadamente.
- Texto de UI em **português brasileiro**. Nomes de código em inglês.
- Tailwind: use `cn()` de `lib/utils.ts` para merge de classes. Sem CSS-in-JS, sem arquivos `.css` novos além do global.

## Edição 2027 (entregue)

Os times do resultado levam nomes de clubes do Brasileirão (`lib/teams.ts`),
sorteados pela seed; cores em `components/resultado/teamColors.ts`.

Identidade "Álbum de figurinhas": modo claro, papel creme, tinta escura, cores
chapadas, foto do jogador como centro. Tokens Tailwind: `paper`, `paper-soft`,
`paper-raised`, `line`, `ink`, `ink-soft`, `field`/`field-soft`/`field-deep`, `sun`,
`ball` (em `globals.css`). Fontes: Bricolage Grotesque (display), Manrope (corpo),
JetBrains Mono (números). O tema casado, o `WeddingMemories` e as cartas especiais
saíram.

- **Fotos.** Campo opcional `photo` no `roster.ts` (webp). `PlayerPhoto` mostra a foto
  ou uma silhueta de fallback, sem o layout pular. As fotos reais já estão em
  `public/players/<nome>.webp` (quase todos; falta só o Max), recortadas na proporção da
  janela da carta (~0,86 de largura/altura, rosto no terço de cima, no máx. 720 px).
  Foto nova: recorte nessa proporção, salve em webp e declare `photo` no `roster.ts`.
  Não deixe PNG/JPG em `public/` (vai pro deploy): originais ficam fora do repo.
  Visitante nunca tem foto.
- **Abertura (splash).** Toca uma vez por sessão (`storage.ts`: `hasSeenSplash`/
  `markSplashSeen`). Reload, inclusive o que o service worker faz quando sai versão nova,
  não repete: um script no `<head>` do layout marca `data-splash-seen` no `<html>` antes
  da hidratação e o CSS esconde a splash.
- **Cartas = jogadores do elenco.** Uma carta por jogador, sem edições especiais; a
  moldura sai sempre do overall (`tierOf`). Não há mais página de álbum.
- **Regras do sorteio.** `DrawRules` (juntos/separados, pares de ids) entra em
  `drawTeams` por parâmetro; `validateRules` lança erro em regra impossível e a UI
  (`RulesEditor`) avisa antes. Sem regras, mesma seed dá o mesmo resultado de antes.
  As regras vivem na seleção em andamento (`storage.ts`, só sessão). O resultado tem
  troca manual de dois jogadores (`lib/swap.ts`), mantida pelo dono.
- **Carta grande.** `CardViewer` (dialog modal) abre com um toque no Elenco
  e no resultado, este só com "ver overall" ligado (senão a carta entregaria o
  número escondido). Setas, teclado e arrasto andam pela lista na ordem da tela.
- **Lesionado.** `injured: true` no `roster.ts` mostra uma cruz vermelha (`InjuryMark`) só
  no elenco e nos times do resultado, nunca nas cartas nem no sorteio. É só aviso: não muda
  sorteio nem overall.
- **Resultado com overall** mostra a média de overall do time (`teamOverall`), na
  mesma escala dos jogadores; é só exibição.
- **Regras ficam recolhidas** atrás de um botão até serem pedidas, pra o painel não
  empurrar a lista no meio da marcação. O motivo do bloqueio aparece no rodapé.
- **Pacotinho.** `PackReveal` mostra as cartas caindo nos times; só apresentação. A
  ordem sai de `revealOrder` (seedada por `result.seed`). A última carta aleatória de cada time aparece grande no centro antes de voar pro lugar. No fim, o confronto (`Matchup`, via `matchup()` de `lib/reveal.ts`: starters
  e próximo com 3+ times) espera o toque. Re-sortear revela de novo;
  recarregar ou re-sortear só os starters não. Respeita "reduzir movimento"; "Pular"
  sempre visível. CSS, sem lib de animação.

Decisões que continuam valendo:

- `skill` é a **única** entrada do `balance.ts`; overall e atributos são visuais
  (um teste acusa incoerência grossa, ex.: skill 5 com carta bronze). Derivar o
  skill do rating foi descartado: viraria sorteio contínuo.
- Estrelas de nível saíram; o overall da carta as substitui no elenco e no resultado.
- Visitante é definido por `OverallSlider` (overall 66 a 91, de 1 em 1). Cada overall
  vira o skill que o elenco usa naquela faixa (`lib/skillSlider.ts`), e o número
  escolhido aparece na carta. "Copiar de um jogador" leva o overall da carta e o
  `skill` real dele.
- Aposentado (`active: false`) tem aparece
  no fim da lista do `/elenco` (sem aba nem filtro próprio), mas nunca entra no
  sorteio nem no pacotinho.

## Estado de desenvolvimento

**MVP pronto e no ar (Vercel).** Elenco, sorteio, resultado e PWA
instalável estão completos. O botão de mandar pro grupo foi removido (não era usado). A edição 2027 (seção acima) está entregue; o que resta
é manutenção, ajuste fino e a chegada das fotos reais.

Antes de commitar: `npm run typecheck`, `npm run lint` e `npm run test:run`.

## Fora de escopo (não reintroduzir sem pedir)

Estas features **existiram e foram removidas por decisão do dono**. Se parecerem
uma boa ideia, elas já foram consideradas — pergunte antes de trazer de volta:

- **Edição de elenco pelo app.** O elenco é uma lista estática em `lib/roster.ts`,
  editada no código pelo dono. A tela `/elenco` é **só leitura**: lista agrupada por
  moldura, overall decrescente (aposentados no fim) e busca por nome — nunca botão de adicionar, remover ou mudar nível.
  Não existe hook de elenco nem persistência de jogador.
- **Export/import de JSON.** Sem backup, e sem nada pra fazer backup: o elenco
  mora no git, não no aparelho.
- **Histórico de sorteios.** Sorteio passado não serve pra nada depois do jogo.
  Não existe o tipo `Draw`, nem persistência de sorteios: o resultado atual mora
  no `sessionStorage` e acabou.

## Domínio (glossário)

| Termo | Significado |
|---|---|
| **Elenco** | Os jogadores do grupo. Lista estática em `lib/roster.ts`, editada no código. |
| **Carta / Destaque** | Cartinha estilo FIFA, uma por jogador do elenco, exibida no elenco e nos times. Derivada do `Player` via `lib/cards.ts`; os seis atributos são parte visual e **não** entram no sorteio (só o `skill` entra). Régua de moldura: bronze inferior ≤ 68, bronze superior ≤ 75, prata inferior ≤ 79, prata superior ≤ 81, ouro inferior ≤ 85, ouro superior acima. |
| **Rating / Overall** | Média dos seis atributos de uma carta (`ratingOf`/`overallOf`). Derivado, nunca declarado à mão. É o que a UI mostra no lugar de estrelas; quem decide o sorteio é o `skill`. |
| **Tier** | Moldura da carta (bronze, prata e ouro, cada um inferior/superior), sempre derivada do overall (`tierOf`). Não há edições especiais. |
| **Regras** | `DrawRules`: pares de jogadores que ficam juntos ou separados no sorteio. Entram em `drawTeams` por parâmetro. |
| **Pacotinho** | Animação de revelação do resultado (`PackReveal`). Só apresentação, ordem de `revealOrder`. |
| **Aposentado** | `active: false`. Fica no elenco (no fim da lista), some do sorteio. |
| **Skill** | Nível do jogador, 0–5 em passos de 0.5. Definido pelo dono, no código. |
| **Nível (Level)** | Nível base: `Math.floor(skill)`, 0–5 inteiro. É o que tem nome ("Craque") e agrupa a UI. |
| **Confirmados** | Subconjunto do elenco selecionado para o sorteio de hoje. |
| **Visitante** | Jogador avulso, só do sorteio de hoje. Definido por seletor de overall (66–91); não entra no elenco. |
| **Formato** | Um tamanho por time (`sizes`). Ex.: `[5,5,5,5]` (4×5), `[6,6,5]`. Cada time entre 5 e 7; diferença máxima entre times: 1 jogador. |
| **Sobras** | Não existem. Quando N não dá pra dividir na régua (5–7 por time), nenhum arranjo aparece e a UI diz quantos tirar ou chamar. |
| **Spread** | `max(soma de skill) - min(soma de skill)` entre times — só compara direito times do mesmo tamanho. O **`avgSpread`** (mesma conta com médias) é o número honesto e é o que o custo do sorteio usa. |
| **Starters** | Os 2 times que começam jogando, quando há 3+. Sorteados. |
| **Próximo** | O 3º da ordem sorteada: entra quando o primeiro jogo acabar. |

## Armadilhas conhecidas

- **Não persista ordem de chegada.** O admin sabe quem chegou primeiro; ele só marca as pessoas na tela. O app não modela isso.
- **A ordem dos jogadores dentro do time exibido deve ser embaralhada.** Se sair ordenada por skill, o pessoal vai ler o ranking e reclamar.
- **O custo é por média, não por soma.** Times podem ter tamanhos diferentes (`6-6-5`), e aí soma pune o time menor por ter um jogador a menos. `DrawResult.spread` continua existindo pra exibição, mas quem decide o sorteio é `avgSpread`. O `shapeSpread` (desempate por perfil) só compara até o tamanho do menor time.
- **`sessionStorage` é síncrono e só existe no client.** Todo acesso passa por `storage.ts` e roda dentro de `useEffect`, nunca no render. Componentes que dependem dele são `'use client'`. O elenco não tem esse problema: vem de `roster.ts`, é constante do bundle e pode ser lido no render.
- **Não duplique regra de negócio na UI.** A tabela `EXACT` do `SortearFooter` é derivada de `validFormats()` no load do módulo (UI chamando lib é permitido). Se mexer nos formatos do `balance.ts`, ela acompanha sozinha — não a reescreva à mão.
- **A régua de tier das cartas mora em `lib/cards.ts` (`tierOf`).** Bronze inferior ≤ 68, bronze superior ≤ 75, prata inferior ≤ 79, prata superior ≤ 81, ouro inferior ≤ 85, ouro superior acima (cortes feitos pela distribuição real do elenco; refaça se os overalls mudarem muito). A arte de cada uma é `public/figurinhas/moldura-<tier>.webp`. Mexer nos cortes é lá; o componente `PlayerCard` só consome.
- **Overall exibido ≠ `skill` que decide.** Mexer num atributo move o overall e a moldura, não o sorteio. Mexer no `skill` muda o sorteio e, sem `stats` declarados, o overall derivado (`defaultOverall`).
- **Revelação é só apresentação.** Nada em `PackReveal` pode alterar o `DrawResult`; aleatoriedade só via `revealOrder` com a seed do resultado.

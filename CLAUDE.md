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
npm run lint
npm run build    # static export → ./out
```

## Arquitetura

Camadas, sem vazamento entre elas:

1. **`src/lib/balance.ts`** — lógica de sorteio. Funções **puras**. Sem React, sem `localStorage`, sem `Date.now()` implícito, sem `Math.random()` direto. A seed entra como parâmetro. É o coração do app e é o único lugar com cobertura de teste obrigatória.
2. **`src/lib/roster.ts`** — o elenco. Lista **estática**, editada à mão no código. Não vem de storage, não é editável pelo app. É a fonte única de verdade dos jogadores.
3. **`src/lib/highlights.ts`** — as cartas de `/destaques`. Lista **estática** editada à mão, no mesmo espírito do `roster.ts` (a figurinha vai em `/public`, em webp). É uma lista à parte: carta não é jogador do elenco e não entra no sorteio (**vai mudar na 2027: ver "Edição 2027"**). O rating não é declarado — `ratingOf()` tira a média dos seis atributos, então mexer num stat move o overall sozinho.
4. **`src/lib/parseList.ts`** — casa a lista de confirmados colada do WhatsApp contra o elenco. Função pura, sem storage e sem React: devolve reconhecidos, ambíguos e não identificados, e quem decide o que fazer é a UI (`components/sorteio/PasteList.tsx`).
5. **`src/lib/storage.ts`** — único lugar que toca storage do navegador. Hoje só `sessionStorage`, para dois dados transitórios: o resultado de `/sorteio` até `/resultado` e a seleção em andamento (sobrevive a reload, morre ao fechar o app). **Nada do usuário é persistido além da sessão.**
6. **`src/app/` + `src/components/`** — UI. Não implementa regra de negócio; só chama `lib`.

## Regras invioláveis

- **`balance.ts` não importa nada.** Nenhum módulo do projeto, nenhuma lib externa. Se precisar de aleatoriedade, use o `mulberry32` local com a seed recebida. Isso garante que o sorteio seja reproduzível a partir da seed.
- **Aleatoriedade sempre seedada.** Nunca `Math.random()` dentro de `lib/`. Componentes podem gerar a seed inicial (`Date.now()`), mas passam pra baixo.
- **Skill é `0` a `5` em passos de `0.5`** (11 valores). Não vira contínuo, não vira "média de votos". O meio ponto é um modificador visual (▲) dentro do nível, não um nível novo: o **nível base** (`Level`, 0–5 inteiro) é que nomeia e agrupa. Ver `lib/levels.ts`.
- **`selecionados === soma(sizes)`.** Sempre. Todo confirmado joga: o sorteio lança erro se não bater e a UI só oferece arranjos que fecham. Times podem ter tamanhos diferentes em um jogador (17 → `6-6-5`), nunca sobra gente de fora.
- **Sem `any`.** TypeScript em strict mode.
- **Não adicione dependência sem necessidade.** Especialmente: nada de state manager (Redux/Zustand/Jotai), nada de fetch lib, nada de date lib. O app não tem servidor nem datas.

## Convenções

- Componentes: `PascalCase.tsx`. Um componente por arquivo, export nomeado.
- Hooks: `useAlgumaCoisa.ts`.
- Utilitários: `camelCase.ts`, funções puras exportadas nomeadamente.
- Texto de UI em **português brasileiro**. Nomes de código em inglês.
- Tailwind: use `cn()` de `lib/utils.ts` para merge de classes. Sem CSS-in-JS, sem arquivos `.css` novos além do global.

## Edição 2027 (planejada — nada abaixo está implementado ainda)

Repaginada completa. Enquanto uma etapa não for implementada, **as regras e a
arquitetura acima continuam valendo como estão**; cada item aqui diz o que vai
mudar nelas. Ao implementar, atualize o resto deste arquivo e apague o aviso.

### Identidade: "Álbum de figurinhas"

Sai o tema casado (mar à noite, modo escuro). Entra um álbum de figurinhas: papel
creme, tinta escura, cores chapadas, e a **foto do jogador como centro do app**.

- Paleta inicial: fundo `#F4ECD8`, tinta `#1B1A17`, vermelho-bola `#E5382B`,
  verde-gramado `#1F7A4D`, amarelo `#F2B82E`. Modo claro (some `color-scheme: dark`).
- Tipografia: display pesado (Bricolage Grotesque ou Archivo Black, a escolher na
  implementação) no lugar do Anton; Manrope no corpo; números em mono.
- Fotos viram figurinhas recortadas com borda branca (o gerador Swift/Vision já existe).
- Renomear os tokens `pitch/grass/flood` pra nomes neutros (`bg/accent/sand`…).
  Hoje o nome mente sobre o valor; fazer numa passada só, não aos poucos.
- Splash nova (sai a foto do altar). Sai o tier `wedding` das cartas e as taglines
  de casório em `HomeTagline`.
- **Remover `WeddingMemories`** (componente, vídeo `public/casado/minhoca.mp4`, o
  tratamento de vídeo no service worker e o CSS órfão). Não vira mural.

### Features

1. **Foto de cada jogador.** Campo opcional `photo` no `roster.ts` (webp em
   `/public`, mesmo caminho das cartas). Aparece em `PlayerTile`, `PlayerRow` e
   `TeamCard`. Sem foto (nem todo mundo vai ter; só "os principais" no começo):
   fallback com iniciais, e o layout não pode quebrar nem "pular". Visitante nunca
   tem foto.
2. **Cartas são os jogadores reais do sorteio.** Hoje carta é decorativa e vive
   em `highlights.ts`, separada do elenco. Na 2027 o **elenco e as cartas viram
   uma lista só**: cada jogador do `roster.ts` tem carta (atributos, moldura,
   foto) e a carta é o que aparece no sorteio. Detalhes e pendências abaixo.
3. **Revelação do sorteio em "pacotinho".** Os jogadores (cartas) caem nos times
   um a um. É **só apresentação**: o resultado vem pronto de `drawTeams` com a seed,
   a animação só decide a ordem de exibição. Essa ordem de revelação deve sair da
   mesma seed (nada de `Math.random()` solto no componente) pra ser reproduzível.
   CSS/`Web Animations`, **sem lib de animação**.
4. **Regras do sorteio.** "Estes ficam juntos" / "estes ficam separados", e
   re-sortear mantendo as travas. É a **única mudança em `balance.ts`**: as regras
   entram como parâmetro (pares de ids), continua puro e sem imports, com teste.
   Regra impossível de cumprir (ex.: par junto maior que o time, ou contradição)
   **lança erro**, como o `selecionados === soma(sizes)`; a UI avisa antes. Isto
   **não** é a troca manual de jogadores do resultado, que foi removida (ver
   `rejected-features` na memória): as regras valem antes do sorteio, o resultado
   continua sem edição manual.

### Desalinhamentos do CLAUDE.md atual com o plano (resolver ao implementar)

- **Arquitetura item 3 e Glossário "Carta / Destaque"** dizem que carta *"não é
  jogador do elenco e não entra no sorteio"* e que `highlights.ts` é lista à parte.
  A feature 2 inverte isso. Ao implementar: fundir `highlights.ts` no `roster.ts`
  (ou fazer a carta derivar do jogador), reescrever esse item e o glossário.
- **Glossário "Skill" × atributos da carta.** Hoje os seis atributos (0–99) "não
  têm relação com o `skill`". Com carta = jogador, o mesmo jogador terá `skill`
  (decide o sorteio) e `rating` (a carta mostra). **Decidido pelo dono:**
  `skill` é a **única** entrada do `balance.ts`; os atributos são parte visual, mais
  um teste que acuse incoerência grossa (ex.: skill 5 com carta bronze). A alternativa
  descartada, derivar o skill do rating, vira o sorteio
  contínuo, que a regra de skill 0–5 em meios-pontos proíbe.
- **Tier das cartas.** Decidido: **uma carta por jogador, sem edições especiais.**
  Acabam `icon/totw/goat/wedding`; a moldura bronze/prata/ouro sai sempre do overall
  (régua em `lib/cards.ts`, bronze ≤ 64, prata ≤ 74, ouro acima). As cartas atuais
  de jogadores do elenco (Caixeta, Aquino, Nenzin, Saad) viram a carta deles; as
  variantes (Carrara Casado, Ditador, Ressaca etc.) saem do app.
- **Visitante por overall.** Decidido: o visitante é definido por um seletor de overall
  (11 posições = os 11 skills, overall 50 a 90 via `defaultOverall`), com atalho
  "copiar de um jogador" (copia o `skill`, não o overall da carta). Passa a aceitar meio
  ponto; cai a regra "nível inteiro apenas". **Estrelas de nível saem**; o overall da
  carta as substitui no elenco e no resultado.
- **Aposentado (`active: false`)** continua no elenco e some do sorteio. A carta dele
  deve continuar existindo (álbum) mas nunca entrar no pacotinho.
- **"balance.ts não importa nada"** continua valendo: as regras do sorteio entram
  por parâmetro, não por import.
- **"Sem dependência nova"** vale pra animação e pra qualquer coisa de imagem. Nada
  de framer-motion e afins.
- **`sessionStorage`**: as regras e a seed da sessão, se precisarem sobreviver a
  reload, passam por `storage.ts` como a seleção em andamento. Nada além da sessão.
- **Memória `pwa-decisions`** diz que `/public` é network-first no service worker.
  Com muita foto (webp) conferir o tamanho total e o comportamento offline antes
  de fechar a feature 1.
- As **fotos chegam depois do sábado**. Todo o resto (tokens, fallback de iniciais,
  fusão elenco+cartas, regras, revelação) deve funcionar sem foto nenhuma.

### Ordem sugerida

1. Identidade (tokens renomeados, tema claro, tipografia, splash) e remoção do
   `WeddingMemories` — não depende de foto.
2. Fusão elenco + cartas (feature 2) e fallback de foto (feature 1).
3. Regras no `balance.ts` com testes (feature 4).
4. Revelação em pacotinho (feature 3), por cima do resultado já pronto.
5. Fotos reais entram conforme chegarem, só mexendo no `roster.ts` e em `/public`.

## Estado de desenvolvimento

**MVP pronto e no ar (Vercel).** Elenco, sorteio, resultado com WhatsApp e PWA
instalável estão completos. A edição 2027 (seção acima) está só planejada; fora
dela, é manutenção e ajuste fino.

Antes de commitar: `npm run typecheck`, `npm run lint` e `npm run test:run`.

## Fora de escopo (não reintroduzir sem pedir)

Estas features **existiram e foram removidas por decisão do dono**. Se parecerem
uma boa ideia, elas já foram consideradas — pergunte antes de trazer de volta:

- **Edição de elenco pelo app.** O elenco é uma lista estática em `lib/roster.ts`,
  editada no código pelo dono. A tela `/elenco` é **só leitura**: lista, busca,
  filtros e agrupamento — nunca botão de adicionar, remover ou mudar nível.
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
| **Carta / Destaque** | Cartinha estilo FIFA da tela `/destaques`. Lista estática em `lib/highlights.ts`, separada do elenco. Tem seis atributos próprios (0–99), que **não** têm relação com o `skill` do sorteio (**na 2027 a carta vira o jogador real; relação skill × atributos pendente, ver "Edição 2027"**). |
| **Rating / Overall** | Média dos seis atributos de uma carta (`ratingOf`). Derivado, nunca declarado à mão. |
| **Tier** | Moldura da carta. Sai da régua de rating (bronze/prata/ouro), salvo quando declarado à mão (`icon`, `totw`, `goat`). |
| **Skill** | Nível do jogador, 0–5 em passos de 0.5. Definido pelo dono, no código. |
| **Nível (Level)** | Nível base: `Math.floor(skill)`, 0–5 inteiro. É o que tem nome ("Craque") e agrupa a UI. |
| **Aposentado** | `active: false`. Fica no elenco, some do sorteio. |
| **Confirmados** | Subconjunto do elenco selecionado para o sorteio de hoje. |
| **Visitante** | Jogador avulso, só do sorteio de hoje. Nível inteiro apenas; não entra no elenco. (**2027: definido por seletor de overall, aceita meio ponto; ver "Edição 2027".**) |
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
- **A régua de tier das cartas mora no `HighlightCard`, não na lib.** `ratingOf()` está em `lib/highlights.ts`, mas o corte bronze/prata/ouro está no componente. É a única regra de destaques fora da lib — se for mexer nos cortes, é lá. Considere mover pra lib se ela crescer.

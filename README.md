# Fut Carrara

Sorteio de times de futebol equilibrados por nível de habilidade.

## Problema

O grupo do WhatsApp tem ~80 pessoas, mas o fut junta 20 e poucos. Todo dia de jogo se perde tempo montando time no olho, e sempre dá discussão de time desequilibrado.

Este app resolve **só o sorteio inicial**. O que acontece depois (quem entra, quem sai, rodízio) continua sendo resolvido na quadra.

## O que o app faz

1. Conhece o elenco fixo do grupo — nome + skill de 0 a 5. A lista mora no
   código (`src/lib/roster.ts`) e só o dono edita; a tela de elenco é só leitura.
2. No dia do jogo, o admin marca quem confirmou.
3. O app sugere os formatos possíveis (ex.: 20 selecionados → `4×5` ou `3×6`).
4. Sorteia os times o mais equilibrados possível, respeitando as regras opcionais de "juntos" e "separados".
5. Revela o resultado num "pacotinho" de cartas (só apresentação; dá pra pular).
6. Se forem 3+ times, sorteia também quais dois começam e quem entra depois.
7. Botão pra copiar o resultado formatado e colar no grupo do WhatsApp.

## O que o app NÃO faz

Deliberadamente fora de escopo:

- Confirmação de presença pelos jogadores (só o admin opera o app)
- Data, horário, local, check-in, geolocalização
- Ordem de chegada persistida (o admin sabe quem chegou primeiro; o app só precisa da lista final)
- Placar, rodadas, fila de espera, quem entra depois
- Login, contas, multi-usuário, backend

Se algum desses virar necessidade real, aí sim se discute backend. Não antes.

## Stack

| Camada | Tecnologia | Motivo |
|---|---|---|
| Framework | Next.js 15 (App Router) | Static export, deploy trivial |
| Linguagem | TypeScript (strict) | |
| UI | React 19 + Tailwind CSS v4 | Tema claro "álbum de figurinhas"; animações em CSS, sem lib |
| Componentes | shadcn/ui | Base acessível, sem lock-in |
| Persistência | nenhuma (elenco no código) | App single-user, offline-first |
| Testes | Vitest | Foco no algoritmo de balanceamento |
| Deploy | Vercel | `output: 'export'`, sem servidor |

**Sem backend, sem banco, sem auth — e sem estado do usuário.** O elenco é uma lista estática no código, versionada no git: mudar nível de alguém é editar `src/lib/roster.ts` e fazer deploy. O app não grava nada no aparelho além do resultado do sorteio atual, que vive no `sessionStorage` e some ao fechar. Logo: não tem o que perder, não tem o que sincronizar e não tem backup pra fazer.

## Regras de negócio

- Skill vai de **0 a 5** em passos de meio ponto. Só o admin edita, no código.
- A UI mostra o **overall** da carta (média dos atributos), não estrelas; só o skill entra no sorteio.
- Regras opcionais: pares que ficam juntos ou separados (regra impossível é recusada).
- Jogadores por time: **5, 6 ou 7**.
- Número de times: **2, 3 ou 4**.
- O sorteio exige `selecionados === numTimes × porTime`. Sobras ficam de fora do sorteio.
- Todo sorteio guarda a `seed` que o gerou — mesma seed, mesmo resultado.
- A ordem dos jogadores dentro de um time é embaralhada na exibição, pra não revelar o ranking de skill.

## Algoritmo de balanceamento

Quatro tentativas independentes; fica a melhor. Cada tentativa é:

1. **Snake draft** — ordena por skill (desc) e distribui em serpentina (1-2-3-3-2-1). Já chega perto do ótimo.
2. **Busca local** — 1000 iterações trocando dois jogadores de times diferentes; mantém a troca quando o custo **não piora**. Aceitar o empate é o que permite atravessar os platôs (várias divisões têm exatamente a mesma soma) em vez de travar no primeiro deles.
3. **Função de custo** — minimiza `max(soma) - min(soma)` entre os times. Desempata pelo **formato**: compara o melhor de cada time com o melhor dos outros, o segundo com o segundo, e assim por diante. É isso que impede "seis medianos" de empatar com "dois monstros + duas pernas de pau" — mesma soma, times opostos na quadra, porque os monstros tocam mais na bola.

O desempate por formato substituiu o desvio-padrão interno, que puxava para o lado errado: premiava o time homogêneo e, na média, deixava a dupla de craques se juntar. Medido no elenco real, em 4×5 e 200 sorteios, a diferença da dupla top caiu de 3.0 para 1.0 no pior caso — e o spread melhorou junto (pior caso de 1.0 para 0.5). Os limites estão travados em `balance.test.ts`.

Roda em milissegundos no browser. É uma função pura em `src/lib/balance.ts` — sem I/O, sem estado, totalmente testável.

## Estrutura

```
src/
├── app/
│   ├── layout.tsx
│   ├── page.tsx              # Home → atalhos p/ elenco e sorteio
│   ├── elenco/page.tsx       # Elenco (só leitura): busca, filtros, níveis
│   ├── sorteio/page.tsx      # Seleção dos confirmados + visitantes + regras + formato
│   ├── resultado/page.tsx    # Pacotinho, times sorteados, quem começa, copiar pro zap
│   └── noticias/page.tsx     # Notícias do grupo
├── components/
│   ├── ui/                   # PlayerPhoto, OverallBadge, OverallSlider, MobileNav, ...
│   ├── cards/                # PlayerCard
│   ├── elenco/               # PlayerRow, Filters
│   ├── sorteio/              # PlayerTile, GuestAdder, GuestCard, RulesEditor, SortearFooter
│   └── resultado/            # PackReveal, TeamCard, StartersBanner, teamColors
├── lib/
│   ├── balance.ts            # ⭐ algoritmo (puro, não importa nada)
│   ├── roster.ts             # ⭐ o elenco — edite aqui pra mudar jogador/nível
│   ├── cards.ts              # overall, atributos e moldura das cartas
│   ├── news.ts               # as notícias — edite aqui pra publicar
│   ├── reveal.ts             # ordem de revelação do pacotinho (seedada)
│   ├── levels.ts             # nome dos níveis, meio ponto
│   ├── storage.ts            # sessionStorage do resultado atual (só isso)
│   ├── whatsapp.ts           # formata o resultado como texto
│   ├── utils.ts              # cn(), uid()
│   └── __tests__/            # balance, roster, cards, reveal, ...
└── types/
    └── index.ts              # Skill, Player, Team, DrawResult, Format
```

**Não há `hooks/`, nem estado global, nem CRUD.** O elenco é constante do bundle;
as telas leem `ROSTER` direto.

## Rodando

```bash
npm install
npm run dev        # http://localhost:3000
npm test           # vitest
npm run build      # gera ./out (static)
```

## Roadmap

- [x] Tipos + algoritmo + testes
- [x] Elenco estático no código
- [x] Tela de elenco (leitura, busca, filtros)
- [x] Tela de sorteio (grid + formatos + visitantes)
- [x] Tela de resultado + copiar pro WhatsApp
- [x] PWA (instalável no celular)
- [x] Deploy na Vercel
- [x] Edição 2027: tema álbum, cartas por jogador, regras, pacotinho
- [x] Fotos reais dos jogadores (`public/players/<id>.webp` + `photo` no `roster.ts`)

**MVP fechado.** Fora de escopo por decisão: edição de elenco pelo app,
export/import de JSON e histórico de sorteios. Os três já existiram no código e
foram removidos. O elenco é do dono e mora no git; um sorteio passado não serve
pra nada depois que o jogo acabou. Menos código, menos estado, menos manutenção.

## Como editar o elenco

Abra `src/lib/roster.ts`, mexa na lista, commite e faça deploy. Os testes de
`roster.test.ts` seguram os erros bobos (id repetido, skill fora do domínio).
Pra pôr a foto de alguém, salve o webp em `public/players/<id>.webp` e declare
`photo` no jogador; sem foto, a carta mostra uma silhueta.

# Quitéria — Design (v1)

**Data:** 2026-07-05
**Status:** aprovado (aguardando revisão do spec escrito)

## Visão

Quitéria é uma assistente pessoal por voz — uma espécie de "Jarvis" minimalista.
Nesta primeira versão ela faz uma coisa bem feita: **ouve você e responde**, com
conversa natural (multi-turno dentro da sessão) e uma presença visual marcante.

É um projeto **open source**: qualquer pessoa clona, coloca suas próprias chaves
de API e roda em casa (self-hosted). Nenhum segredo do autor vai no repositório.

## Princípios

- **Fazer uma coisa bem:** ouvir e responder. Nada além disso no v1.
- **Desacoplado:** escuta, cérebro e voz são módulos independentes atrás de
  interfaces claras, escolhidos por configuração. Trocar um provedor não mexe nos
  outros.
- **Seguro por padrão:** chaves de API vivem só no backend, nunca no navegador.
  Só `.env.example` é versionado; o `.env` real fica no `.gitignore`.
- **Amigável para self-host:** instruções claras de instalação e execução, em
  quatro idiomas (pt-BR, inglês, espanhol, francês).
- **YAGNI:** o que não é essencial para "ouvir e responder" fica de fora, mas a
  arquitetura deixa a porta aberta.

## Stack

| Camada | Escolha | Motivo |
|---|---|---|
| Renderer visual | **Canvas 2D** (código do Fable, portado para TS) | Já entrega o visual aprovado a 60fps com ~680 partículas; reescrever em WebGL seria retrabalho sem retorno. |
| Build/frontend | **Vite + TypeScript** | Tipos e módulos deixam o código novo (áudio, integração) seguro. Renderer é portado quase intacto. |
| Backend local | **Node + Fastify** | Uma linguagem só nos dois lados (TS); leve; bom para streaming de áudio. |
| Cérebro (LLM) | **Anthropic — Claude** | Excelente em PT-BR; conversa natural. |
| Escuta (STT) | **OpenAI — transcrição (Whisper / gpt-4o-transcribe)** | Melhor reconhecimento de PT-BR. |
| Voz (TTS) | **ElevenLabs** | Voz mais natural e expressiva; ótimo timbre para a "cara" da Quitéria. |
| Licença | **MIT** | Permissiva, padrão para projeto pessoal OSS. |

### Por que Node e não Python (backend)

Mantém **uma linguagem só** entre frontend e backend. O coração do projeto é
orquestrar 3 APIs + servir uma interface — não processamento de ML local. Python
brilharia no segundo caso; aqui só adicionaria troca de contexto. Fastify (em vez
de Express) por ser mais leve e com bom suporte a streaming.

### Por que Canvas 2D e não Three.js

O visual já foi construído (pelo Claude Fable) em Canvas 2D e aprovado. A função
`project()` faz a matemática 3D na mão (inclinação + roll + perspectiva). ~680
partículas é trivial para Canvas 2D. Migrar para WebGL reescreveria código
funcionando com risco de perder o look exato — retrabalho puro.

## Arquitetura

```
┌─────────────────── NAVEGADOR (Vite + TS + Canvas 2D) ──────────────────┐
│  • Cena visual: núcleo framboesa + 2 cinturões oblíquos em X           │
│  • Captura de mic: segura ESPAÇO para falar (MediaRecorder)            │
│  • Toca a voz da resposta                                             │
│  • Máquina de estados: repouso → ouvindo → (pensando) → falando       │
│  • Chama o backend via /api (proxy do Vite)                           │
└───────────────────────────────┬────────────────────────────────────────┘
                                 │  POST /api/converse  (áudio)
┌───────────────────────────────┴────────────────────────────────────────┐
│  BACKEND LOCAL (Node + Fastify)  —  guarda as chaves (.env)           │
│    stt.ts    → OpenAI       (áudio → texto)                          │
│    brain.ts  → Claude       (texto + histórico → resposta)          │
│    tts.ts    → ElevenLabs   (texto → áudio)                         │
│    histórico da conversa em memória (na sessão) + system prompt      │
└─────────────────────────────────────────────────────────────────────────┘
```

Dev: Vite em `:5173`, Fastify em `:3000`, com proxy `/api` → backend.

## Fluxo de uma interação

1. Usuário **segura ESPAÇO** → estado `listening` (framboesa rebaixado, órbita
   lenta); começa a gravar o microfone.
2. **Solta ESPAÇO** → para de gravar; status vira `( pensando… )` (visual de
   repouso, sem estado novo); envia o áudio para `POST /api/converse`.
3. Backend: `stt` transcreve → adiciona ao histórico → `brain` (Claude) responde
   → `tts` (ElevenLabs) gera o áudio. Retorna `{ transcript, reply, audio }`.
4. Frontend toca o áudio → estado `speaking` (framboesa aceso, contorno branco,
   órbita rápida, núcleo pulsa).
5. Áudio termina → volta para `idle` (repouso).

A camada de voz só chama `Quiteria.setState("listening" | "speaking" | "idle")`;
a cena reage sozinha. Esse ponto de acoplamento já existe no código do Fable.

## Componentes

### Frontend (`src/`)

- **`orb/renderer.ts`** — motor Canvas 2D portado do `js/quiteria.js`. Desenha
  núcleo + cinturões; interpola parâmetros vivos por frame. Sem lógica de voz.
- **`orb/states.ts`** — definição pura dos estados (cores, velocidade orbital,
  contorno, respiração do núcleo) e a matemática de interpolação. **Testável.**
- **`audio/recorder.ts`** — captura de microfone via `MediaRecorder`; API do tipo
  `start()` / `stop(): Blob`. Trata permissão negada.
- **`audio/player.ts`** — toca o áudio da resposta; dispara `speaking` no início
  e `idle` no fim.
- **`api/client.ts`** — chama `POST /api/converse` com o áudio; devolve
  `{ transcript, reply, audioUrl }`. Trata erro de rede/servidor.
- **`main.ts`** — bootstrap: conecta DOM, atalhos (ESPAÇO, teclas 1/2/3),
  recorder, player, client e a máquina de estados.
- **`styles/style.css`** — portado do CSS do Fable (tokens, wordmark, status,
  controles).

### Backend (`server/`)

- **`index.ts`** — app Fastify; serve o frontend buildado em produção; rota
  `POST /converse` que orquestra stt → brain → tts.
- **`stt.ts`** — interface `transcribe(audio): Promise<string>`; implementação
  OpenAI.
- **`brain.ts`** — interface `respond(text, history): Promise<string>`;
  implementação Claude. Mantém o histórico e injeta o system prompt (a
  personalidade da Quitéria: PT-BR, calorosa, concisa, prestativa).
- **`tts.ts`** — interface `speak(text): Promise<Buffer>`; implementação
  ElevenLabs.
- **`config.ts`** — lê `.env`; expõe chaves, IDs de modelo, voice id, persona.
  Falha com mensagem clara se faltar alguma chave.

As três interfaces (`stt` / `brain` / `tts`) são o ponto de desacoplamento: um
self-hoster troca a implementação (ex: Whisper local) sem tocar no resto.

## Estados visuais

Mantém os três estados do Fable, sempre interpolados (nunca troca seca):

| Estado | Gatilho | Cor | Órbita | Contorno | Núcleo |
|---|---|---|---|---|---|
| **repouso** (`idle`) | parada | framboesa base `#E8145E` | média | tênue | brilho estável |
| **ouvindo** (`listening`) | segura ESPAÇO | framboesa rebaixado `#8A1B47` | lenta | tênue | leve recuo |
| **falando** (`speaking`) | tocando a voz | framboesa aceso `#FF4D8D` | rápida | branco/glow | pulsa com a voz |

"Pensando" (durante o processamento) é apenas o texto do status, reusando o visual
de repouso — sem inventar estado novo.

## Configuração e segredos

- `.env` (no `.gitignore`) com: `ANTHROPIC_API_KEY`, `OPENAI_API_KEY`,
  `ELEVENLABS_API_KEY`, `ELEVENLABS_VOICE_ID`, e opcionalmente os IDs de modelo.
- `.env.example` (versionado) com as mesmas chaves em branco e um comentário
  explicando cada uma e onde criá-la.
- As chaves **nunca** são enviadas ao frontend; toda chamada aos provedores sai do
  backend.

## Tratamento de erros (nunca trava)

- **Mic negado:** aviso discreto no status pedindo permissão.
- **Falha de API / rede:** volta para `idle` e mostra `( erro — tenta de novo )`.
- **Chave ausente na inicialização:** backend falha com mensagem clara dizendo
  qual variável falta.

## Open source e documentação

- **Licença:** MIT (arquivo `LICENSE`).
- **READMEs multilíngues:** `README.md` (**pt-BR**, raiz) + `README.en.md`,
  `README.es.md`, `README.fr.md`. Logo no topo de cada arquivo há um **seletor de
  idiomas** (linha de links: `pt-BR · English · Español · Français`) apontando
  para as outras versões. Cada README traz um **guia de self-host**: pré-requisitos
  (Node), onde criar cada uma das 3 chaves de API (com links), copiar
  `.env.example` → `.env`, instalar, rodar em dev, abrir no navegador.
- **Sem segredos versionados:** confirmado por `.gitignore` + só `.env.example`.

## Estrutura de pastas

```
quiteria/
  index.html
  package.json
  tsconfig.json
  vite.config.ts
  LICENSE
  README.md              (pt-BR, raiz + seletor de idiomas no topo)
  README.en.md
  README.es.md
  README.fr.md
  .gitignore             (inclui .env)
  .env.example
  src/
    main.ts
    orb/renderer.ts
    orb/states.ts
    audio/recorder.ts
    audio/player.ts
    api/client.ts
    styles/style.css
  server/
    index.ts
    stt.ts
    brain.ts
    tts.ts
    config.ts
  docs/
    superpowers/specs/2026-07-05-quiteria-design.md
```

O `index.html`, `css/style.css` e `js/quiteria.js` atuais (do Fable) são a base
portada para essa estrutura; o visual não muda.

## Testes

- **`orb/states.ts`** — parâmetros e interpolação (funções puras).
- **`stt` / `brain` / `tts`** — com os SDKs mockados.
- **`/converse`** — orquestração com os três módulos mockados.
- **Visual** — validação no olho (cena 3D não se testa automaticamente).

## Fora do escopo (v1)

- Palavra de ativação ("Quitéria" sempre ouvindo).
- Memória que sobrevive ao restart.
- Múltiplas vozes / personalidades.
- Virar app desktop (Tauri/Electron).

A arquitetura deixa todos esses caminhos abertos.

# quitéria — protótipo (beta do Fable)

> **Arquivo histórico.** Este diretório é o beta original da forma visual, feito
> pelo Claude Fable em Canvas 2D puro (sem build, sem backend) — congelado aqui
> como referência. O app de verdade vive na raiz do repositório; o visual dele é
> portado deste protótipo. Para rodar este beta isolado: `cd prototype && python3 -m http.server 8000`.

Assistente pessoal. Nesta fase, apenas a **forma base**: a presença visual dela,
100% estática (sem backend, sem build).

## A forma

Um núcleo framboesa orbitado por dois cinturões de partículas em órbita oblíqua,
cruzados em X — como dois cinturões de asteroides. Três estados, sempre com
transição suave:

| Estado | Cor | Órbita |
|---|---|---|
| repouso | framboesa `#E8145E` | velocidade média |
| ouvindo | framboesa rebaixada `#8A1B47` | lenta |
| falando | framboesa acesa + contorno branco | rápida |

## Rodar

```sh
python3 -m http.server 8000
# abrir http://localhost:8000
```

Controles de demonstração: botões no canto, teclas `1` `2` `3`, ou segurar
`espaço` para "ouvindo".

## Integração (fase 2)

A engine expõe a API que a camada de voz vai usar:

```js
Quiteria.setState("listening"); // "idle" | "listening" | "speaking"
Quiteria.state;                 // estado atual
```

## Decisões de stack

- **Vanilla HTML/CSS/JS + Canvas 2D.** ~520 partículas é trivial para Canvas 2D
  a 60fps; Three.js/WebGL seria dependência sem retorno. Sem build step: nada
  para quebrar.
- **Fase 2 (ouvir e responder):** Web Speech API (`SpeechRecognition` +
  `SpeechSynthesis`), nativa do Chrome — continua sem dependências. Se quiser
  voz de mais qualidade depois, aí entra backend (Whisper + TTS).
- **Fase 3 (cérebro):** conectar um LLM por trás da conversa.
- Se o projeto crescer (config, histórico, telas), o passo natural é migrar
  para **Vite + TypeScript** — não agora.

## Roadmap

- [x] Fase 1 — forma visual estática com estados
- [ ] Fase 2 — ouvir (STT) e falar (TTS) via Web Speech API
- [ ] Fase 3 — cérebro (LLM) respondendo de verdade

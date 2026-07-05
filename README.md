# quitéria

**🌐 [pt-BR](README.md) · [English](README.en.md) · [Español](README.es.md) · [Français](README.fr.md)**

Uma assistente pessoal por voz, minimalista e dark-first. Você segura `espaço`,
fala, e a Quitéria responde em voz alta — enquanto um núcleo framboesa orbitado
por dois cinturões de partículas reage ao que está acontecendo.

![Quitéria](docs/quiteria.png)

## Como funciona

Navegador (visual + microfone) ⟷ backend local (guarda as chaves) que orquestra
três serviços trocáveis: **OpenAI** (fala→texto), **Claude** (o cérebro) e
**ElevenLabs** (voz). As chaves ficam **só no backend**, nunca no navegador.

## Rodar em casa (self-host)

**Pré-requisitos:** [Node.js](https://nodejs.org) 20 ou superior.

1. **Clone e instale**
   ```sh
   git clone https://github.com/<seu-usuario>/quiteria.git
   cd quiteria
   npm install
   ```
2. **Crie suas chaves de API** (uma de cada):
   - Anthropic (Claude): https://console.anthropic.com/settings/keys
   - OpenAI (transcrição): https://platform.openai.com/api-keys
   - ElevenLabs (voz): https://elevenlabs.io/app/settings/api-keys
3. **Configure**
   ```sh
   cp .env.example .env
   # abra o .env e cole suas três chaves
   ```
4. **Rode**
   ```sh
   npm run dev
   ```
5. Abra **http://localhost:5173**, segure `espaço` e fale.

## Personalizar

- **Voz:** defina `ELEVENLABS_VOICE_ID` no `.env` (veja a galeria de vozes).
- **Personalidade:** ajuste `SYSTEM_PROMPT` no `.env`.
- **Modelo do cérebro:** `LLM_MODEL` (padrão `claude-sonnet-5`; qualidade máxima
  `claude-opus-4-8`).
- **Trocar de provedor:** os serviços em `server/stt.ts`, `server/brain.ts` e
  `server/tts.ts` ficam atrás de interfaces — implemente a mesma interface para
  usar outro provedor (ex: Whisper local) sem tocar no resto.

## Licença

MIT — veja [LICENSE](LICENSE).

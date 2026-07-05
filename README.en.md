# quitéria

**🌐 [pt-BR](README.md) · [English](README.en.md) · [Español](README.es.md) · [Français](README.fr.md)**

A minimalist, dark-first personal voice assistant. Hold `space`, speak, and
Quitéria answers out loud while a raspberry orb made of two particle belts reacts
in real time.

![Quitéria](docs/quiteria.png)

## How it works

Browser (visual + microphone) ⟷ local backend (keeps the keys safe) that
orchestrates three swappable services: **OpenAI** (speech to text), **Claude**
(the brain), and **ElevenLabs** (voice). The keys stay **only on the backend**,
never in the browser.

## Run at home (self-host)

**Prerequisite:** [Node.js](https://nodejs.org) 20 or newer.

1. **Clone and install**
   ```sh
   git clone https://github.com/<seu-usuario>/quiteria.git
   cd quiteria
   npm install
   ```
2. **Create your API keys** (one of each):
   - Anthropic (Claude): https://console.anthropic.com/settings/keys
   - OpenAI (transcription): https://platform.openai.com/api-keys
   - ElevenLabs (voice): https://elevenlabs.io/app/settings/api-keys
3. **Configure**
   ```sh
   cp .env.example .env
   # open .env and paste your three keys
   ```
4. **Run**
   ```sh
   npm run dev
   ```
5. Open **http://localhost:5173**, hold `space`, and speak.

## Customize

- **Voice:** set `ELEVENLABS_VOICE_ID` in `.env` (see the voice library).
- **Personality:** adjust `SYSTEM_PROMPT` in `.env`.
- **Brain model:** `LLM_MODEL` (default `claude-sonnet-5`; highest quality
  `claude-opus-4-8`).
- **Swap providers:** the services in `server/stt.ts`, `server/brain.ts`, and
  `server/tts.ts` sit behind interfaces. Implement the same interface to use a
  different provider (for example, local Whisper) without touching the rest.

## License

MIT — see [LICENSE](LICENSE).

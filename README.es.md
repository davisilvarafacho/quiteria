# quitéria

**🌐 [pt-BR](README.md) · [English](README.en.md) · [Español](README.es.md) · [Français](README.fr.md)**

Un asistente personal por voz, minimalista y dark-first. Mantén pulsada la tecla
`espacio`, habla, y Quitéria responde en voz alta mientras un núcleo frambuesa
rodeado por dos cinturones de partículas reacciona en tiempo real.

![Quitéria](docs/quiteria.png)

## Cómo funciona

Navegador (visual + micrófono) ⟷ backend local (guarda las claves) que orquesta
tres servicios intercambiables: **OpenAI** (voz a texto), **Claude** (el
cerebro) y **ElevenLabs** (voz). Las claves quedan **solo en el backend**, nunca
en el navegador.

## Ejecutar en casa (self-host)

**Requisito:** [Node.js](https://nodejs.org) 20 o superior.

1. **Clona e instala**
   ```sh
   git clone https://github.com/<seu-usuario>/quiteria.git
   cd quiteria
   npm install
   ```
2. **Crea tus claves de API** (una de cada):
   - Anthropic (Claude): https://console.anthropic.com/settings/keys
   - OpenAI (transcripción): https://platform.openai.com/api-keys
   - ElevenLabs (voz): https://elevenlabs.io/app/settings/api-keys
3. **Configura**
   ```sh
   cp .env.example .env
   # abre .env y pega tus tres claves
   ```
4. **Ejecuta**
   ```sh
   npm run dev
   ```
5. Abre **http://localhost:5173**, mantén pulsada `espacio` y habla.

## Personalizar

- **Voz:** define `ELEVENLABS_VOICE_ID` en `.env` (mira la biblioteca de voces).
- **Personalidad:** ajusta `SYSTEM_PROMPT` en `.env`.
- **Modelo del cerebro:** `LLM_MODEL` (por defecto `claude-sonnet-5`; máxima
  calidad `claude-opus-4-8`).
- **Cambiar de proveedor:** los servicios en `server/stt.ts`, `server/brain.ts`
  y `server/tts.ts` están detrás de interfaces. Implementa la misma interfaz
  para usar otro proveedor (por ejemplo Whisper local) sin tocar el resto.

## Licencia

MIT — mira [LICENSE](LICENSE).

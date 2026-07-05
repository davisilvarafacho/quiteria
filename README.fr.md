# quitéria

**🌐 [pt-BR](README.md) · [English](README.en.md) · [Español](README.es.md) · [Français](README.fr.md)**

Un assistant personnel vocal, minimaliste et dark-first. Maintenez la touche
`espace`, parlez, et Quitéria répond à voix haute pendant qu'un noyau framboise
entouré de deux ceintures de particules réagit en temps réel.

![Quitéria](docs/quiteria.png)

## Comment ça marche

Navigateur (visuel + micro) ⟷ backend local (garde les clés) qui orchestre
trois services interchangeables : **OpenAI** (parole vers texte), **Claude**
(le cerveau) et **ElevenLabs** (voix). Les clés restent **uniquement sur le
backend**, jamais dans le navigateur.

## Lancer chez soi (self-host)

**Pré-requis :** [Node.js](https://nodejs.org) 20 ou plus récent.

1. **Cloner et installer**
   ```sh
   git clone https://github.com/<seu-usuario>/quiteria.git
   cd quiteria
   npm install
   ```
2. **Créer vos clés API** (une de chaque) :
   - Anthropic (Claude) : https://console.anthropic.com/settings/keys
   - OpenAI (transcription) : https://platform.openai.com/api-keys
   - ElevenLabs (voix) : https://elevenlabs.io/app/settings/api-keys
3. **Configurer**
   ```sh
   cp .env.example .env
   # ouvrez .env et collez vos trois clés
   ```
4. **Lancer**
   ```sh
   npm run dev
   ```
5. Ouvrez **http://localhost:5173**, maintenez `espace` enfoncé et parlez.

## Personnaliser

- **Voix :** définissez `ELEVENLABS_VOICE_ID` dans `.env` (voir la bibliothèque
  de voix).
- **Personnalité :** ajustez `SYSTEM_PROMPT` dans `.env`.
- **Modèle du cerveau :** `LLM_MODEL` (par défaut `claude-sonnet-5`; qualité
  maximale `claude-opus-4-8`).
- **Changer de fournisseur :** les services dans `server/stt.ts`,
  `server/brain.ts` et `server/tts.ts` sont derrière des interfaces. Implémentez
  la même interface pour utiliser un autre fournisseur (par exemple Whisper
  local) sans toucher au reste.

## Licence

MIT — voir [LICENSE](LICENSE).

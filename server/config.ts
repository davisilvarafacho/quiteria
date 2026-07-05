export interface QuiteriaConfig {
  port: number;
  frontendOrigin: string;
  anthropicApiKey: string;
  openaiApiKey: string;
  elevenLabsApiKey: string;
  llmModel: string;
  sttModel: string;
  ttsModel: string;
  ttsOutputFormat: string;
  voiceId: string;
  systemPrompt: string;
}

const DEFAULT_SYSTEM_PROMPT =
  "Você é a Quitéria, uma assistente pessoal por voz. Fale em português do Brasil, " +
  "com um tom caloroso, direto e natural. Suas respostas são faladas em voz alta, então " +
  "seja concisa: uma ou duas frases quando possível, sem listas nem markdown, sem emojis. " +
  "Se não souber algo, diga com honestidade.";

function required(env: NodeJS.ProcessEnv, key: string): string {
  const value = env[key];
  if (!value) throw new Error(`Variável de ambiente obrigatória ausente: ${key}. Copie .env.example para .env e preencha.`);
  return value;
}

// Default ElevenLabs voice ("Rachel", multilingual-capable); override with ELEVENLABS_VOICE_ID.
const DEFAULT_VOICE_ID = "21m00Tcm4TlvDq8ikWAM";

export function loadConfig(env: NodeJS.ProcessEnv = process.env): QuiteriaConfig {
  return {
    port: Number(env.PORT ?? 9000),
    frontendOrigin: env.FRONTEND_ORIGIN ?? "http://localhost:5173",
    anthropicApiKey: required(env, "ANTHROPIC_API_KEY"),
    openaiApiKey: required(env, "OPENAI_API_KEY"),
    elevenLabsApiKey: required(env, "ELEVENLABS_API_KEY"),
    llmModel: env.LLM_MODEL ?? "claude-sonnet-5",
    sttModel: env.STT_MODEL ?? "gpt-4o-transcribe",
    ttsModel: env.TTS_MODEL ?? "eleven_multilingual_v2",
    ttsOutputFormat: env.TTS_OUTPUT_FORMAT ?? "mp3_44100_128",
    voiceId: env.ELEVENLABS_VOICE_ID ?? DEFAULT_VOICE_ID,
    systemPrompt: env.SYSTEM_PROMPT ?? DEFAULT_SYSTEM_PROMPT,
  };
}

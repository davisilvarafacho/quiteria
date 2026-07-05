import "dotenv/config";
import Fastify from "fastify";
import cors from "@fastify/cors";
import multipart from "@fastify/multipart";
import fastifyStatic from "@fastify/static";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";
import { existsSync } from "node:fs";
import Anthropic from "@anthropic-ai/sdk";
import OpenAI from "openai";
import { ElevenLabsClient } from "@elevenlabs/elevenlabs-js";
import { loadConfig } from "./config";
import { createOpenAiStt } from "./stt";
import { createClaudeBrain } from "./brain";
import { createElevenLabsTts } from "./tts";
import { registerConverseRoute } from "./converse";

const config = loadConfig();
const app = Fastify({ logger: true });

await app.register(cors, {
  origin: [config.frontendOrigin, "http://127.0.0.1:5173"],
});
await app.register(multipart, { limits: { fileSize: 25 * 1024 * 1024 } });

const stt = createOpenAiStt(new OpenAI({ apiKey: config.openaiApiKey }), config.sttModel);
const brain = createClaudeBrain(new Anthropic({ apiKey: config.anthropicApiKey }), {
  model: config.llmModel, system: config.systemPrompt,
});
// The ElevenLabs SDK narrows `outputFormat` to a literal union while our config (and the
// service's ElevenLabsLike interface) type it as `string`, so a structural cast is needed here.
const elevenLabsClient = new ElevenLabsClient({ apiKey: config.elevenLabsApiKey }) as unknown as Parameters<
  typeof createElevenLabsTts
>[0];
const tts = createElevenLabsTts(elevenLabsClient, {
  voiceId: config.voiceId, modelId: config.ttsModel, outputFormat: config.ttsOutputFormat,
});

app.get("/api/health", async () => ({ ok: true }));
await app.register(async (api) => registerConverseRoute(api, { stt, brain, tts }), { prefix: "/api" });

// serve the built frontend in production (dev uses the Vite server + /api proxy)
const dist = resolve(dirname(fileURLToPath(import.meta.url)), "../dist");
if (existsSync(dist)) {
  await app.register(fastifyStatic, { root: dist });
}

app.listen({ port: config.port, host: "0.0.0.0" })
  .then(() => app.log.info(`Quitéria ouvindo em http://localhost:${config.port}`))
  .catch((err) => { app.log.error(err); process.exit(1); });

import type { FastifyInstance } from "fastify";
import type { SttService } from "./stt";
import type { BrainService } from "./brain";
import type { TtsService } from "./tts";

export function registerConverseRoute(
  app: FastifyInstance,
  deps: { stt: SttService; brain: BrainService; tts: TtsService },
): void {
  app.post("/converse", async (req, reply) => {
    let file;
    try {
      file = await req.file();
    } catch {
      file = undefined;
    }
    if (!file) return reply.code(400).send({ error: "Nenhum áudio enviado." });

    let audioIn: Buffer;
    try {
      audioIn = await file.toBuffer();
    } catch (err) {
      req.log.error(err);
      return reply.code(400).send({ error: "Áudio inválido." });
    }

    try {
      const transcript = await deps.stt.transcribe(audioIn, file.filename || "audio.webm");
      req.log.info({ filename: file.filename, size: audioIn.length, transcript }, "Áudio recebido e transcrito");

      const answer = await deps.brain.respond(transcript);
      const audioOut = await deps.tts.speak(answer);
      req.log.info({ transcript, reply: answer, audioLength: audioOut.length }, "Resposta gerada e enviada");

      return reply.send({
        transcript,
        reply: answer,
        audio: `data:audio/mpeg;base64,${audioOut.toString("base64")}`,
      });
    } catch (err) {
      req.log.error(err);
      return reply.code(502).send({ error: "Falha ao falar com um provedor." });
    }
  });
}

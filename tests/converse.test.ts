import { describe, it, expect, vi } from "vitest";
import Fastify from "fastify";
import multipart from "@fastify/multipart";
import { registerConverseRoute } from "../server/converse";

async function buildApp(overrides = {}) {
  const deps = {
    stt: { transcribe: vi.fn().mockResolvedValue("pergunta") },
    brain: { respond: vi.fn().mockResolvedValue("resposta"), history: () => [] },
    tts: { speak: vi.fn().mockResolvedValue(Buffer.from([9, 9])) },
    ...overrides,
  };
  const app = Fastify();
  await app.register(multipart);
  registerConverseRoute(app, deps as any);
  await app.ready();
  return { app, deps };
}

function multipartBody(field: string, filename: string, bytes: Buffer) {
  const boundary = "----quiteriatest";
  const head = `--${boundary}\r\nContent-Disposition: form-data; name="${field}"; filename="${filename}"\r\nContent-Type: audio/webm\r\n\r\n`;
  const tail = `\r\n--${boundary}--\r\n`;
  return { boundary, payload: Buffer.concat([Buffer.from(head), bytes, Buffer.from(tail)]) };
}

describe("POST /converse", () => {
  it("runs stt -> brain -> tts and returns transcript, reply, audio", async () => {
    const { app, deps } = await buildApp();
    const { boundary, payload } = multipartBody("audio", "clip.webm", Buffer.from([1, 2, 3]));
    const res = await app.inject({
      method: "POST", url: "/converse", payload,
      headers: { "content-type": `multipart/form-data; boundary=${boundary}` },
    });
    expect(res.statusCode).toBe(200);
    const body = res.json();
    expect(body.transcript).toBe("pergunta");
    expect(body.reply).toBe("resposta");
    expect(body.audio).toMatch(/^data:audio\/mpeg;base64,/);
    expect(deps.brain.respond).toHaveBeenCalledWith("pergunta");
  });

  it("returns 400 when no audio file is provided", async () => {
    const { app } = await buildApp();
    const res = await app.inject({ method: "POST", url: "/converse" });
    expect(res.statusCode).toBe(400);
  });

  it("returns 502 when a provider throws", async () => {
    const { app } = await buildApp({ brain: { respond: vi.fn().mockRejectedValue(new Error("boom")), history: () => [] } });
    const { boundary, payload } = multipartBody("audio", "clip.webm", Buffer.from([1]));
    const res = await app.inject({
      method: "POST", url: "/converse", payload,
      headers: { "content-type": `multipart/form-data; boundary=${boundary}` },
    });
    expect(res.statusCode).toBe(502);
  });
});

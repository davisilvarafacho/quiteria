import { describe, it, expect } from "vitest";
import Fastify from "fastify";
import cors from "@fastify/cors";
import { registerConverseRoute } from "../server/converse";

describe("CORS", () => {
  it("allows the frontend origin on the API", async () => {
    const app = Fastify();
    await app.register(cors, {
      origin: ["http://localhost:5173", "http://127.0.0.1:5173"],
    });
    registerConverseRoute(app, {
      stt: { transcribe: async () => "x" },
      brain: { respond: async () => "y", history: () => [] },
      tts: { speak: async () => Buffer.from([1, 2, 3]) },
    });
    await app.ready();

    const res = await app.inject({
      method: "OPTIONS",
      url: "/converse",
      headers: { origin: "http://localhost:5173", "access-control-request-method": "POST" },
    });

    expect(res.statusCode).toBe(204);
    expect(res.headers["access-control-allow-origin"]).toBe("http://localhost:5173");
  });
});

import { describe, it, expect } from "vitest";
import { loadConfig } from "../server/config";

const full = {
  ANTHROPIC_API_KEY: "a", OPENAI_API_KEY: "o", ELEVENLABS_API_KEY: "e",
};

describe("loadConfig", () => {
  it("throws naming the missing key", () => {
    expect(() => loadConfig({ OPENAI_API_KEY: "o", ELEVENLABS_API_KEY: "e" }))
      .toThrow(/ANTHROPIC_API_KEY/);
  });
  it("applies model defaults", () => {
    const c = loadConfig(full);
    expect(c.llmModel).toBe("claude-sonnet-5");
    expect(c.sttModel).toBe("gpt-4o-transcribe");
    expect(c.ttsModel).toBe("eleven_multilingual_v2");
    expect(c.ttsOutputFormat).toBe("mp3_44100_128");
    expect(c.port).toBe(9000);
    expect(c.frontendOrigin).toBe("http://localhost:5173");
  });
  it("lets env override model + voice + port", () => {
    const c = loadConfig({
      ...full,
      LLM_MODEL: "claude-opus-4-8",
      ELEVENLABS_VOICE_ID: "xyz",
      PORT: "4000",
      FRONTEND_ORIGIN: "http://127.0.0.1:5173",
    });
    expect(c.llmModel).toBe("claude-opus-4-8");
    expect(c.voiceId).toBe("xyz");
    expect(c.port).toBe(4000);
    expect(c.frontendOrigin).toBe("http://127.0.0.1:5173");
  });
  it("ships a non-empty pt-BR system prompt", () => {
    expect(loadConfig(full).systemPrompt.toLowerCase()).toContain("quitéria");
  });
});

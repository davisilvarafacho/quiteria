import { describe, it, expect, vi } from "vitest";
import { createOpenAiStt } from "../server/stt";

describe("createOpenAiStt", () => {
  it("calls the model and returns the transcript text", async () => {
    const create = vi.fn().mockResolvedValue({ text: "olá quitéria" });
    const client = { audio: { transcriptions: { create } } } as any;
    const stt = createOpenAiStt(client, "gpt-4o-transcribe");

    const text = await stt.transcribe(Buffer.from("fake-audio"), "audio.webm");

    expect(text).toBe("olá quitéria");
    expect(create).toHaveBeenCalledOnce();
    expect(create.mock.calls[0][0].model).toBe("gpt-4o-transcribe");
  });
});

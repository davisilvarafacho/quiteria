import { describe, it, expect, vi } from "vitest";
import { createElevenLabsTts } from "../server/tts";

function streamOf(chunks: Uint8Array[]): ReadableStream<Uint8Array> {
  return new ReadableStream({
    start(c) { for (const ch of chunks) c.enqueue(ch); c.close(); },
  });
}

describe("createElevenLabsTts", () => {
  it("passes voice + params and returns a Buffer of the audio bytes", async () => {
    const convert = vi.fn().mockResolvedValue(streamOf([new Uint8Array([1, 2]), new Uint8Array([3])]));
    const client = { textToSpeech: { convert } } as any;
    const tts = createElevenLabsTts(client, { voiceId: "v1", modelId: "eleven_multilingual_v2", outputFormat: "mp3_44100_128" });

    const buf = await tts.speak("olá");

    expect(convert).toHaveBeenCalledWith("v1", expect.objectContaining({
      text: "olá", modelId: "eleven_multilingual_v2", outputFormat: "mp3_44100_128",
    }));
    expect([...buf]).toEqual([1, 2, 3]);
  });
});

import { Readable } from "node:stream";

export interface TtsService {
  speak(text: string): Promise<Buffer>;
}

interface ElevenLabsLike {
  textToSpeech: {
    convert(
      voiceId: string,
      opts: { text: string; modelId: string; outputFormat: string },
    ): Promise<ReadableStream<Uint8Array> | Readable>;
  };
}

export async function streamToBuffer(stream: ReadableStream<Uint8Array> | Readable): Promise<Buffer> {
  if ("getReader" in stream) {
    const reader = stream.getReader();
    const chunks: Uint8Array[] = [];
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      if (value) chunks.push(value);
    }
    return Buffer.concat(chunks);
  }

  return await new Promise<Buffer>((resolve, reject) => {
    const chunks: Buffer[] = [];
    stream.on("data", (chunk) => {
      chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
    });
    stream.once("end", () => resolve(Buffer.concat(chunks)));
    stream.once("error", reject);
  });
}

export function createElevenLabsTts(
  client: ElevenLabsLike,
  opts: { voiceId: string; modelId: string; outputFormat: string },
): TtsService {
  return {
    async speak(text) {
      const stream = await client.textToSpeech.convert(opts.voiceId, {
        text, modelId: opts.modelId, outputFormat: opts.outputFormat,
      });
      return streamToBuffer(stream);
    },
  };
}

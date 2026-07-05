import OpenAI, { toFile } from "openai";

export interface SttService {
  transcribe(audio: Buffer, filename: string): Promise<string>;
}

export function createOpenAiStt(client: Pick<OpenAI, "audio">, model: string): SttService {
  return {
    async transcribe(audio, filename) {
      const file = await toFile(audio, filename);
      const result = await client.audio.transcriptions.create({ file, model });
      return result.text.trim();
    },
  };
}

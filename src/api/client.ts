export interface ConverseResult {
  transcript: string;
  reply: string;
  audioUrl: string;
}

interface ConverseResponse {
  transcript: string;
  reply: string;
  audio: string;
}

export async function converse(audio: Blob): Promise<ConverseResult> {
  const form = new FormData();
  form.append("audio", audio, "fala.webm");

  const res = await fetch("http://localhost:9000/api/converse", {
    method: "POST",
    body: form,
  });

  if (!res.ok) {
    throw new Error(`Quitéria respondeu ${res.status}`);
  }

  const data = await res.json() as ConverseResponse;
  return {
    transcript: data.transcript,
    reply: data.reply,
    audioUrl: data.audio,
  };
}

export interface Recorder {
  start(): Promise<void>;
  stop(): Promise<Blob>;
  isRecording(): boolean;
}

export function createRecorder(): Recorder {
  let stream: MediaStream | null = null;
  let recorder: MediaRecorder | null = null;
  let chunks: BlobPart[] = [];

  return {
    async start() {
      if (recorder?.state === "recording") return;
      if (!navigator.mediaDevices?.getUserMedia) {
        throw new Error("Microfone indisponível.");
      }

      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      chunks = [];
      recorder = new MediaRecorder(stream, { mimeType: "audio/webm" });
      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) chunks.push(event.data);
      };
      recorder.start();
    },

    async stop() {
      if (!recorder || recorder.state !== "recording") {
        return new Blob([]);
      }

      const current = recorder;
      const currentStream = stream;

      return await new Promise<Blob>((resolve, reject) => {
        current.onstop = () => {
          currentStream?.getTracks().forEach((track) => track.stop());
          recorder = null;
          stream = null;
          resolve(new Blob(chunks, { type: "audio/webm" }));
          chunks = [];
        };
        current.onerror = () => {
          currentStream?.getTracks().forEach((track) => track.stop());
          recorder = null;
          stream = null;
          reject(new Error("Falha ao gravar áudio."));
        };
        current.stop();
      });
    },

    isRecording() {
      return recorder?.state === "recording";
    },
  };
}

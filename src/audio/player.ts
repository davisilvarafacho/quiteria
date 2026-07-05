export async function playAudio(url: string): Promise<void> {
  await new Promise<void>((resolve) => {
    const audio = new Audio(url);
    const done = () => {
      audio.onended = null;
      audio.onerror = null;
      resolve();
    };

    audio.onended = done;
    audio.onerror = done;
    void audio.play().catch(done);
  });
}

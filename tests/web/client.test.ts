import { describe, it, expect, vi, beforeEach } from "vitest";
import { converse } from "../../src/api/client";

beforeEach(() => {
  vi.restoreAllMocks();
});

describe("converse", () => {
  it("posts the audio and returns transcript, reply, audioUrl", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ transcript: "oi", reply: "olá", audio: "data:audio/mpeg;base64,AAAA" }),
    });
    vi.stubGlobal("fetch", fetchMock);

    const result = await converse(new Blob([new Uint8Array([1])], { type: "audio/webm" }));

    expect(fetchMock).toHaveBeenCalledWith("http://localhost:9000/api/converse", expect.objectContaining({ method: "POST" }));
    expect(fetchMock.mock.calls[0][1].body).toBeInstanceOf(FormData);
    expect(result).toEqual({ transcript: "oi", reply: "olá", audioUrl: "data:audio/mpeg;base64,AAAA" });
  });

  it("throws on a non-ok response", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: false, status: 502, json: async () => ({}) }));
    await expect(converse(new Blob([]))).rejects.toThrow();
  });
});

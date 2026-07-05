import { describe, it, expect, vi } from "vitest";
import { createClaudeBrain } from "../server/brain";

function fakeClient(reply: string) {
  const create = vi.fn().mockResolvedValue({ content: [{ type: "text", text: reply }] });
  return { create, client: { messages: { create } } };
}

describe("createClaudeBrain", () => {
  it("sends system + user message and returns the assistant text", async () => {
    const { create, client } = fakeClient("oi, tudo bem?");
    const brain = createClaudeBrain(client as any, { model: "claude-sonnet-5", system: "sys" });

    const out = await brain.respond("olá");

    expect(out).toBe("oi, tudo bem?");
    const args = create.mock.calls[0][0];
    expect(args.model).toBe("claude-sonnet-5");
    expect(args.system).toBe("sys");
    expect(args.messages).toEqual([{ role: "user", content: "olá" }]);
  });

  it("accumulates multi-turn history", async () => {
    const { create, client } = fakeClient("segunda resposta");
    const brain = createClaudeBrain(client as any, { model: "m", system: "s" });
    await brain.respond("primeira");
    await brain.respond("segunda");

    const args = create.mock.calls[1][0];
    expect(args.messages).toEqual([
      { role: "user", content: "primeira" },
      { role: "assistant", content: "segunda resposta" },
      { role: "user", content: "segunda" },
    ]);
    expect(brain.history()).toHaveLength(4);
  });

  it("trims history to maxTurns", async () => {
    const { client } = fakeClient("r");
    const brain = createClaudeBrain(client as any, { model: "m", system: "s", maxTurns: 2 });
    await brain.respond("a");
    await brain.respond("b");
    await brain.respond("c");
    expect(brain.history().length).toBeLessThanOrEqual(2);
  });
});

export interface Turn { role: "user" | "assistant"; content: string }

export interface BrainService {
  respond(userText: string): Promise<string>;
  history(): ReadonlyArray<Turn>;
}

interface AnthropicLike {
  messages: {
    create(args: {
      model: string; max_tokens: number; system: string; messages: Turn[];
    }): Promise<{ content: Array<{ type: string; text?: string }> }>;
  };
}

export function createClaudeBrain(
  client: AnthropicLike,
  opts: { model: string; system: string; maxTurns?: number; maxTokens?: number },
): BrainService {
  const maxTurns = opts.maxTurns ?? 20;
  const maxTokens = opts.maxTokens ?? 400;
  const turns: Turn[] = [];

  return {
    async respond(userText) {
      turns.push({ role: "user", content: userText });
      const message = await client.messages.create({
        model: opts.model,
        max_tokens: maxTokens,
        system: opts.system,
        messages: turns.slice(-maxTurns),
      });
      const text = message.content
        .filter((b) => b.type === "text" && b.text)
        .map((b) => b.text!)
        .join("")
        .trim();
      turns.push({ role: "assistant", content: text });
      if (turns.length > maxTurns) turns.splice(0, turns.length - maxTurns);
      return text;
    },
    history() { return turns; },
  };
}

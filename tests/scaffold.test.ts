import { describe, it, expect } from "vitest";
import pkg from "../package.json";

describe("scaffold", () => {
  it("declares the core dependencies", () => {
    expect(pkg.dependencies).toHaveProperty("fastify");
    expect(pkg.dependencies).toHaveProperty("@anthropic-ai/sdk");
    expect(pkg.dependencies).toHaveProperty("openai");
    expect(pkg.dependencies).toHaveProperty("@elevenlabs/elevenlabs-js");
  });
});

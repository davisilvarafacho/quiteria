import { describe, it, expect } from "vitest";
import { lerp, mixRgb, approach, STATE_TARGETS, STATE_COLORS, LABELS } from "../../src/orb/states";

describe("states", () => {
  it("lerp interpolates linearly", () => {
    expect(lerp(0, 10, 0.5)).toBe(5);
  });
  it("mixRgb blends channels", () => {
    expect(mixRgb({ r: 0, g: 0, b: 0 }, { r: 10, g: 20, b: 30 }, 0.5)).toEqual({ r: 5, g: 10, b: 15 });
  });
  it("approach moves toward target and converges", () => {
    let v = 0;
    for (let i = 0; i < 200; i++) v = approach(v, 1, 0.016);
    expect(v).toBeCloseTo(1, 2);
  });
  it("listening is slower than idle, speaking is faster", () => {
    expect(STATE_TARGETS.listening.speed).toBeLessThan(STATE_TARGETS.idle.speed);
    expect(STATE_TARGETS.speaking.speed).toBeGreaterThan(STATE_TARGETS.idle.speed);
  });
  it("only speaking lights the white rim", () => {
    expect(STATE_TARGETS.speaking.rim).toBe(1);
    expect(STATE_TARGETS.idle.rim).toBe(0);
    expect(STATE_TARGETS.listening.rim).toBe(0);
  });
  it("exposes pt-BR labels for every state", () => {
    expect(LABELS.idle).toBe("( em repouso )");
    expect(LABELS.listening).toBe("( ouvindo )");
    expect(LABELS.speaking).toBe("( falando )");
    expect(Object.keys(STATE_COLORS)).toEqual(["idle", "listening", "speaking"]);
  });
});

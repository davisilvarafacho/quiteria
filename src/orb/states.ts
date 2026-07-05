export type OrbState = "idle" | "listening" | "speaking";

export interface Rgb { r: number; g: number; b: number }

export interface StateParams {
  speed: number;
  rim: number;
  glow: number;
  breathHz: number;
  breathAmp: number;
}

export const STATE_COLORS: Record<OrbState, Rgb> = {
  idle: { r: 232, g: 20, b: 94 },       // framboesa
  listening: { r: 138, g: 27, b: 71 },  // framboesa rebaixada
  speaking: { r: 255, g: 77, b: 141 },  // framboesa acesa
};

export const STATE_TARGETS: Record<OrbState, StateParams> = {
  idle: { speed: 1.0, rim: 0, glow: 1.0, breathHz: 0.14, breathAmp: 0.05 },
  listening: { speed: 0.38, rim: 0, glow: 0.55, breathHz: 0.08, breathAmp: 0.09 },
  speaking: { speed: 2.7, rim: 1, glow: 1.3, breathHz: 0.55, breathAmp: 0.14 },
};

export const LABELS: Record<OrbState, string> = {
  idle: "( em repouso )",
  listening: "( ouvindo )",
  speaking: "( falando )",
};

export const CORE_HI: Rgb = { r: 255, g: 138, b: 178 };
export const WHITE: Rgb = { r: 247, g: 242, b: 244 };

export const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;

export const mixRgb = (a: Rgb, b: Rgb, t: number): Rgb => ({
  r: lerp(a.r, b.r, t),
  g: lerp(a.g, b.g, t),
  b: lerp(a.b, b.b, t),
});

// frame-rate-independent easing toward a target (matches the Fable engine's k = 1 - e^(-dt*rate))
export const approach = (current: number, target: number, dt: number, rate = 3.2): number =>
  lerp(current, target, 1 - Math.exp(-dt * rate));

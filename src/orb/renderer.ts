import {
  type OrbState, STATE_COLORS, STATE_TARGETS, CORE_HI, WHITE,
  approach, mixRgb,
} from "./states";

export function createOrb(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext("2d")!;
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const motionScale = reducedMotion ? 0.12 : 1;

  let state: OrbState = "idle";
  const live = {
    speed: 1, rim: 0, glow: 1, breathHz: 0.14, breathAmp: 0.05,
    color: { ...STATE_COLORS.idle },
  };

  // --- belts (verbatim constants/setup from js/quiteria.js lines 45-66) ---
  const TILT = 1.19, ROLL = 0.56, PARTICLES_PER_BELT = 340, FOV = 3.2;
  const belts = [{ roll: ROLL, particles: [] as any[] }, { roll: -ROLL, particles: [] as any[] }];
  const gauss = () => (Math.random() + Math.random() + Math.random()) / 3 - 0.5;
  for (const belt of belts) {
    for (let i = 0; i < PARTICLES_PER_BELT; i++) {
      belt.particles.push({
        angle: Math.random() * Math.PI * 2,
        radius: 1 + gauss() * 0.13,
        thickness: gauss() * 0.06,
        speed: 0.75 + Math.random() * 0.5,
        size: 0.55 + Math.random() * 1.15,
      });
    }
  }

  let W = 0, H = 0, DPR = 1, beltRadius = 0, coreRadius = 0;
  function resize() {
    DPR = Math.min(devicePixelRatio || 1, 2);
    W = innerWidth; H = innerHeight;
    canvas.width = W * DPR; canvas.height = H * DPR;
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    const base = Math.min(W, H);
    beltRadius = base * 0.30; coreRadius = base * 0.075;
  }
  addEventListener("resize", resize); resize();

  const rgba = (c: { r: number; g: number; b: number }, a: number) =>
    `rgba(${c.r | 0},${c.g | 0},${c.b | 0},${a})`;

  function project(p: any, roll: number, wobble: number) {
    const x0 = Math.cos(p.angle) * p.radius, y0 = Math.sin(p.angle) * p.radius, z0 = p.thickness;
    const tilt = TILT + wobble, cosT = Math.cos(tilt), sinT = Math.sin(tilt);
    const y1 = y0 * cosT - z0 * sinT, z1 = y0 * sinT + z0 * cosT;
    const cosR = Math.cos(roll), sinR = Math.sin(roll);
    const x2 = x0 * cosR - y1 * sinR, y2 = x0 * sinR + y1 * cosR;
    const scale = FOV / (FOV + z1);
    return { x: x2 * scale, y: y2 * scale, z: z1, scale };
  }

  function drawCore(cx: number, cy: number, t: number) {
    const breath = 1 + Math.sin(t * live.breathHz * Math.PI * 2) * live.breathAmp;
    const r = coreRadius * breath * (0.9 + live.glow * 0.1);
    const halo = ctx.createRadialGradient(cx, cy, 0, cx, cy, r * 3.4);
    halo.addColorStop(0, rgba(live.color, 0.34 * live.glow));
    halo.addColorStop(1, rgba(live.color, 0));
    ctx.fillStyle = halo;
    ctx.fillRect(cx - r * 3.4, cy - r * 3.4, r * 6.8, r * 6.8);
    const center = mixRgb(mixRgb(CORE_HI, live.color, 0.25), WHITE, live.rim * 0.55);
    const core = ctx.createRadialGradient(cx - r * 0.2, cy - r * 0.25, r * 0.05, cx, cy, r);
    core.addColorStop(0, rgba(center, 1));
    core.addColorStop(0.55, rgba(live.color, 0.95));
    core.addColorStop(1, rgba(live.color, 0));
    ctx.fillStyle = core;
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
  }

  function drawParticle(cx: number, cy: number, pr: number, alpha: number) {
    if (live.rim > 0.02) {
      ctx.fillStyle = rgba(WHITE, alpha * live.rim);
      ctx.beginPath(); ctx.arc(cx, cy, pr + 0.9, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = rgba(live.color, alpha);
    ctx.beginPath(); ctx.arc(cx, cy, pr, 0, Math.PI * 2); ctx.fill();
  }

  let last = performance.now();
  const back: any[] = [], front: any[] = [];
  function frame(now: number) {
    const dt = Math.min((now - last) / 1000, 0.05); last = now;
    const t = now / 1000;
    const target = STATE_TARGETS[state];
    live.speed = approach(live.speed, target.speed, dt);
    live.rim = approach(live.rim, target.rim, dt);
    live.glow = approach(live.glow, target.glow, dt);
    live.breathHz = approach(live.breathHz, target.breathHz, dt);
    live.breathAmp = approach(live.breathAmp, target.breathAmp, dt);
    live.color = mixRgb(live.color, STATE_COLORS[state], 1 - Math.exp(-dt * 3.2));

    ctx.clearRect(0, 0, W, H);
    const cx = W / 2, cy = H / 2;
    const wobble = Math.sin(t * 0.07) * 0.06 * motionScale;
    back.length = 0; front.length = 0;
    const w = live.speed * motionScale * dt * 0.55;
    for (const belt of belts) {
      for (const p of belt.particles) {
        p.angle += w * p.speed;
        const q = project(p, belt.roll, wobble);
        (q.z > 0 ? back : front).push(q);
      }
    }
    for (const q of back) {
      const depth = (q.scale - 0.76) / 0.48;
      drawParticle(cx + q.x * beltRadius, cy + q.y * beltRadius, q.scale * 1.1, Math.min(0.7, 0.3 + depth * 0.5));
    }
    drawCore(cx, cy, t);
    for (const q of front) {
      const depth = (q.scale - 0.76) / 0.48;
      drawParticle(cx + q.x * beltRadius, cy + q.y * beltRadius, q.scale * 1.25, Math.min(1, 0.45 + depth * 0.55));
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  return {
    setState(next: OrbState): OrbState { if (STATE_TARGETS[next]) state = next; return state; },
    getState(): OrbState { return state; },
  };
}

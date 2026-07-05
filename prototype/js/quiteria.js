/* quitéria — forma base
   núcleo + dois cinturões de partículas em órbita oblíqua formando um X.
   estados: idle | listening | speaking, sempre interpolados (nunca troca seca). */

(() => {
  "use strict";

  const canvas = document.getElementById("orb");
  const ctx = canvas.getContext("2d");
  const statusEl = document.getElementById("status");
  const buttons = [...document.querySelectorAll(".controls button")];

  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ------------------------------------------------------------------ cores */
  const COLORS = {
    idle:      { r: 232, g: 20,  b: 94  },   // framboesa
    listening: { r: 138, g: 27,  b: 71  },   // framboesa rebaixada
    speaking:  { r: 255, g: 77,  b: 141 },   // framboesa acesa
  };
  const CORE_HI = { r: 255, g: 138, b: 178 };
  const WHITE   = { r: 247, g: 242, b: 244 };

  /* alvos por estado: velocidade orbital, contorno branco, brilho do núcleo,
     ritmo e amplitude da respiração do núcleo */
  const STATES = {
    idle:      { speed: 1.0,  rim: 0, glow: 1.0,  breathHz: 0.14, breathAmp: 0.05 },
    listening: { speed: 0.38, rim: 0, glow: 0.55, breathHz: 0.08, breathAmp: 0.09 },
    speaking:  { speed: 2.7,  rim: 1, glow: 1.3,  breathHz: 0.55, breathAmp: 0.14 },
  };
  const LABELS = {
    idle: "( em repouso )",
    listening: "( ouvindo )",
    speaking: "( falando )",
  };

  let state = "idle";
  /* parâmetros vivos, interpolados a cada frame em direção ao estado alvo */
  const live = {
    speed: 1, rim: 0, glow: 1, breathHz: 0.14, breathAmp: 0.05,
    color: { ...COLORS.idle },
  };

  /* ------------------------------------------------------------- cinturões */
  const TILT = 1.19;         // ~68°: abertura oblíqua do anel (face-on -> elipse)
  const ROLL = 0.56;         // ~32°: inclinação de cada cinturão; ± forma o X
  const PARTICLES_PER_BELT = 340;

  const belts = [
    { roll: ROLL, particles: [] },
    { roll: -ROLL, particles: [] },
  ];

  const gauss = () => (Math.random() + Math.random() + Math.random()) / 3 - 0.5;

  for (const belt of belts) {
    for (let i = 0; i < PARTICLES_PER_BELT; i++) {
      belt.particles.push({
        angle: Math.random() * Math.PI * 2,
        radius: 1 + gauss() * 0.13,             // dispersão em torno do raio base
        thickness: gauss() * 0.06,              // espessura fora do plano
        speed: 0.75 + Math.random() * 0.5,      // variação individual
        size: 0.55 + Math.random() * 1.15,
      });
    }
  }

  /* --------------------------------------------------------------- canvas */
  let W = 0, H = 0, DPR = 1, beltRadius = 0, coreRadius = 0;

  function resize() {
    DPR = Math.min(devicePixelRatio || 1, 2);
    W = innerWidth;
    H = innerHeight;
    canvas.width = W * DPR;
    canvas.height = H * DPR;
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    const base = Math.min(W, H);
    beltRadius = base * 0.30;
    coreRadius = base * 0.075;
  }
  addEventListener("resize", resize);
  resize();

  /* ------------------------------------------------------------ desenho */
  const rgba = (c, a) => `rgba(${c.r | 0},${c.g | 0},${c.b | 0},${a})`;
  const lerp = (a, b, t) => a + (b - a) * t;
  const mix = (a, b, t) => ({ r: lerp(a.r, b.r, t), g: lerp(a.g, b.g, t), b: lerp(a.b, b.b, t) });

  const FOV = 3.2; // perspectiva (em unidades de raio do cinturão)

  function project(p, roll, wobble) {
    /* anel no plano XY -> abre em elipse (rotação em X) -> rola em Z (± forma o X) */
    const x0 = Math.cos(p.angle) * p.radius;
    const y0 = Math.sin(p.angle) * p.radius;
    const z0 = p.thickness;

    const tilt = TILT + wobble;
    const cosT = Math.cos(tilt), sinT = Math.sin(tilt);
    const y1 = y0 * cosT - z0 * sinT;
    const z1 = y0 * sinT + z0 * cosT;

    const cosR = Math.cos(roll), sinR = Math.sin(roll);
    const x2 = x0 * cosR - y1 * sinR;
    const y2 = x0 * sinR + y1 * cosR;

    const scale = FOV / (FOV + z1);
    return { x: x2 * scale, y: y2 * scale, z: z1, scale };
  }

  function drawCore(cx, cy, t) {
    const breath = 1 + Math.sin(t * live.breathHz * Math.PI * 2) * live.breathAmp;
    const r = coreRadius * breath * (0.9 + live.glow * 0.1);

    /* halo largo */
    const halo = ctx.createRadialGradient(cx, cy, 0, cx, cy, r * 3.4);
    halo.addColorStop(0, rgba(live.color, 0.34 * live.glow));
    halo.addColorStop(1, rgba(live.color, 0));
    ctx.fillStyle = halo;
    ctx.fillRect(cx - r * 3.4, cy - r * 3.4, r * 6.8, r * 6.8);

    /* esfera: centro quente -> framboesa -> borda */
    const center = mix(mix(CORE_HI, live.color, 0.25), WHITE, live.rim * 0.55);
    const core = ctx.createRadialGradient(cx - r * 0.2, cy - r * 0.25, r * 0.05, cx, cy, r);
    core.addColorStop(0, rgba(center, 1));
    core.addColorStop(0.55, rgba(live.color, 0.95));
    core.addColorStop(1, rgba(live.color, 0));
    ctx.fillStyle = core;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawParticle(cx, cy, pr, alpha) {
    if (live.rim > 0.02) {
      /* contorno branco: disco branco levemente maior por trás do ponto */
      ctx.fillStyle = rgba(WHITE, alpha * live.rim);
      ctx.beginPath();
      ctx.arc(cx, cy, pr + 0.9, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = rgba(live.color, alpha);
    ctx.beginPath();
    ctx.arc(cx, cy, pr, 0, Math.PI * 2);
    ctx.fill();
  }

  /* --------------------------------------------------------------- loop */
  const motionScale = reducedMotion ? 0.12 : 1;
  let last = performance.now();
  const back = [], front = [];

  function frame(now) {
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    const t = now / 1000;

    /* interpola parâmetros vivos em direção ao estado alvo */
    const target = STATES[state];
    const k = 1 - Math.exp(-dt * 3.2);
    live.speed = lerp(live.speed, target.speed, k);
    live.rim = lerp(live.rim, target.rim, k);
    live.glow = lerp(live.glow, target.glow, k);
    live.breathHz = lerp(live.breathHz, target.breathHz, k);
    live.breathAmp = lerp(live.breathAmp, target.breathAmp, k);
    live.color = mix(live.color, COLORS[state], k);

    ctx.clearRect(0, 0, W, H);
    const cx = W / 2, cy = H / 2;
    const wobble = Math.sin(t * 0.07) * 0.06 * motionScale; // precessão sutil

    back.length = 0;
    front.length = 0;

    const w = live.speed * motionScale * dt * 0.55;
    for (const belt of belts) {
      for (const p of belt.particles) {
        p.angle += w * p.speed;
        const q = project(p, belt.roll, wobble);
        (q.z > 0 ? back : front).push(q);
      }
    }

    /* trás do núcleo -> núcleo -> frente (oclusão simples) */
    for (const q of back) {
      const depth = (q.scale - 0.76) / 0.48; // ~0..1 do mais fundo ao mais perto
      drawParticle(cx + q.x * beltRadius, cy + q.y * beltRadius,
        q.scale * 1.1, Math.min(0.7, 0.3 + depth * 0.5));
    }
    drawCore(cx, cy, t);
    for (const q of front) {
      const depth = (q.scale - 0.76) / 0.48;
      drawParticle(cx + q.x * beltRadius, cy + q.y * beltRadius,
        q.scale * 1.25, Math.min(1, 0.45 + depth * 0.55));
    }

    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  /* ------------------------------------------------------------- estados */
  function setState(next) {
    if (!STATES[next] || next === state) return;
    state = next;
    statusEl.textContent = LABELS[next];
    statusEl.style.color = next === "speaking" ? "var(--white-rim)" : "var(--text-dim)";
    for (const b of buttons) b.setAttribute("aria-pressed", String(b.dataset.state === next));
  }

  for (const b of buttons) b.addEventListener("click", () => setState(b.dataset.state));

  const KEYS = { 1: "idle", 2: "listening", 3: "speaking" };
  addEventListener("keydown", (e) => {
    if (KEYS[e.key]) setState(KEYS[e.key]);
    if (e.code === "Space" && !e.repeat) { e.preventDefault(); setState("listening"); }
  });
  addEventListener("keyup", (e) => {
    if (e.code === "Space") setState("idle");
  });

  /* ponto de acoplamento da fase 2 (voz): Quiteria.setState("listening") etc. */
  window.Quiteria = { setState, get state() { return state; } };

  /* debug: ?state=listening abre direto num estado */
  const initial = new URLSearchParams(location.search).get("state");
  if (initial) setState(initial);
})();

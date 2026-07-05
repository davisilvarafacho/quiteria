import { createOrb } from "./orb/renderer";
import { type OrbState, LABELS } from "./orb/states";
import { createRecorder } from "./audio/recorder";
import { playAudio } from "./audio/player";
import { converse } from "./api/client";
import "./styles/style.css";

const canvas = document.getElementById("orb") as HTMLCanvasElement;
const statusEl = document.getElementById("status")!;
const buttons = [...document.querySelectorAll<HTMLButtonElement>(".controls button")];
const orb = createOrb(canvas);
const recorder = createRecorder();

export function setState(next: OrbState) {
  const applied = orb.setState(next);
  statusEl.textContent = LABELS[applied];
  statusEl.style.color = applied === "speaking" ? "var(--white-rim)" : "var(--text-dim)";
  for (const b of buttons) b.setAttribute("aria-pressed", String(b.dataset.state === applied));
}

function setStatusText(text: string) {
  statusEl.textContent = text;
}

for (const b of buttons) b.addEventListener("click", () => setState(b.dataset.state as OrbState));

let busy = false;
let spaceHeld = false;

async function beginListening() {
  if (busy || recorder.isRecording()) return;
  try {
    await recorder.start();
    setState("listening");
    if (!spaceHeld) void finishAndRespond();
  } catch {
    setStatusText("( permita o microfone )");
    spaceHeld = false;
  }
}

async function finishAndRespond() {
  if (!recorder.isRecording() || busy) return;
  busy = true;
  try {
    const audio = await recorder.stop();
    setState("idle");
    setStatusText("( pensando… )");
    const { audioUrl } = await converse(audio);
    setState("speaking");
    await playAudio(audioUrl);
  } catch {
    setStatusText("( erro — tenta de novo )");
  } finally {
    setState("idle");
    busy = false;
    spaceHeld = false;
  }
}

const DEMO: Record<string, OrbState> = { "1": "idle", "2": "listening", "3": "speaking" };
addEventListener("keydown", (e) => {
  if (DEMO[e.key]) setState(DEMO[e.key]);
  if (e.code === "Space" && !e.repeat) {
    e.preventDefault();
    spaceHeld = true;
    void beginListening();
  }
});
addEventListener("keyup", (e) => {
  if (e.code === "Space") {
    e.preventDefault();
    spaceHeld = false;
    void finishAndRespond();
  }
});

// voice coupling point (Task 12 replaces the raw key handlers above with real capture)
declare global { interface Window { Quiteria: { setState: typeof setState; readonly state: OrbState } } }
window.Quiteria = { setState, get state() { return orb.getState(); } };

const initial = new URLSearchParams(location.search).get("state") as OrbState | null;
if (initial) setState(initial);

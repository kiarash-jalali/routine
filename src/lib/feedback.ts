/**
 * Sound, haptics and celebration bursts. The only module that makes noise or
 * vibrates (docs/design-system.md §6). Browser-only: every entry point checks
 * for `window` and fails silently, because feedback must never break an action.
 */

export type FeedbackKind =
  | "tap" // any button press: haptic only
  | "select" // tab, segment, chip: soft tick
  | "check" // an item marked done
  | "uncheck" // an item reopened
  | "save" // something added or saved
  | "remove" // something deleted
  | "success" // a bigger finish: a set, a meal plan, a reminder
  | "celebrate" // the biggest moments: the day saved, a workout finished
  | "open" // a sheet opens
  | "error"; // validation or request failure

export type FeedbackSettings = { sound: boolean; haptics: boolean };

const storageKey = "rootine-feedback";
const changeEvent = "rootine-feedback-change";
export const burstEvent = "rootine-burst";

export type BurstDetail = {
  x: number;
  y: number;
  color: string;
  count: number;
  spread: "ring" | "confetti";
};

let cached: FeedbackSettings | null = null;

export function getFeedbackSettings(): FeedbackSettings {
  if (cached) return cached;
  let value: FeedbackSettings = { sound: true, haptics: true };
  try {
    const raw = localStorage.getItem(storageKey);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<FeedbackSettings>;
      value = { sound: parsed.sound !== false, haptics: parsed.haptics !== false };
    }
  } catch {
    /* defaults */
  }
  cached = value;
  return value;
}

export function setFeedbackSettings(next: FeedbackSettings) {
  cached = next;
  try {
    localStorage.setItem(storageKey, JSON.stringify(next));
  } catch {
    /* keep for this visit */
  }
  window.dispatchEvent(new Event(changeEvent));
}

export function subscribeFeedbackSettings(listener: () => void) {
  window.addEventListener(changeEvent, listener);
  return () => window.removeEventListener(changeEvent, listener);
}

function reducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/* ---------------- Sound (Web Audio, synthesised) ---------------- */

let audio: AudioContext | null = null;

function context(): AudioContext | null {
  if (audio) return audio;
  const Ctor =
    window.AudioContext ??
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  try {
    audio = new Ctor();
  } catch {
    return null;
  }
  return audio;
}

type Note = { freq: number; at: number; length: number; gain: number; type?: OscillatorType; slide?: number };

function play(notes: Note[]) {
  // Never create audio before the person has interacted: browsers block it and warn.
  const activation = (navigator as Navigator & { userActivation?: { hasBeenActive: boolean } }).userActivation;
  if (activation && !activation.hasBeenActive) return;
  const ctx = context();
  if (!ctx) return;
  if (ctx.state === "suspended") void ctx.resume();
  const start = ctx.currentTime + 0.005;
  const master = ctx.createGain();
  master.gain.value = 1;
  master.connect(ctx.destination);
  for (const note of notes) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = note.type ?? "sine";
    const t0 = start + note.at;
    osc.frequency.setValueAtTime(note.freq, t0);
    if (note.slide) osc.frequency.exponentialRampToValueAtTime(note.slide, t0 + note.length);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(note.gain, t0 + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + note.length);
    osc.connect(gain);
    gain.connect(master);
    osc.start(t0);
    osc.stop(t0 + note.length + 0.02);
  }
}

// Notes from a bright pentatonic set so any two sounds in a row agree.
const C6 = 1046.5;
const E6 = 1318.5;
const G6 = 1568;
const A5 = 880;
const C7 = 2093;

const sounds: Partial<Record<FeedbackKind, Note[]>> = {
  select: [{ freq: 1800, at: 0, length: 0.035, gain: 0.025, type: "triangle" }],
  check: [
    { freq: C6, at: 0, length: 0.12, gain: 0.07, type: "sine" },
    { freq: G6, at: 0.07, length: 0.22, gain: 0.08, type: "sine" },
    { freq: G6 * 2, at: 0.07, length: 0.12, gain: 0.012, type: "sine" },
  ],
  uncheck: [{ freq: G6, at: 0, length: 0.16, gain: 0.04, type: "sine", slide: E6 }],
  save: [
    { freq: 520, at: 0, length: 0.09, gain: 0.07, type: "sine", slide: 900 },
    { freq: E6, at: 0.06, length: 0.14, gain: 0.04, type: "sine" },
  ],
  remove: [{ freq: 600, at: 0, length: 0.14, gain: 0.05, type: "sine", slide: 300 }],
  success: [
    { freq: E6, at: 0, length: 0.14, gain: 0.07 },
    { freq: G6, at: 0.08, length: 0.14, gain: 0.07 },
    { freq: C7, at: 0.16, length: 0.3, gain: 0.07 },
  ],
  celebrate: [
    { freq: C6, at: 0, length: 0.16, gain: 0.08 },
    { freq: E6, at: 0.09, length: 0.16, gain: 0.08 },
    { freq: G6, at: 0.18, length: 0.16, gain: 0.08 },
    { freq: C7, at: 0.27, length: 0.5, gain: 0.09 },
    { freq: C7 * 1.5, at: 0.27, length: 0.4, gain: 0.015, type: "triangle" },
  ],
  open: [{ freq: 300, at: 0, length: 0.12, gain: 0.03, type: "sine", slide: 520 }],
  error: [
    { freq: 220, at: 0, length: 0.12, gain: 0.09, type: "triangle", slide: 160 },
    { freq: A5 / 4, at: 0.1, length: 0.14, gain: 0.06, type: "triangle", slide: 140 },
  ],
};

/* ---------------- Haptics ---------------- */

const vibrations: Partial<Record<FeedbackKind, number | number[]>> = {
  tap: 8,
  select: 6,
  check: [12, 40, 18],
  uncheck: 10,
  save: 14,
  remove: 18,
  success: [14, 50, 14, 50, 24],
  celebrate: [20, 60, 20, 60, 40],
  error: [40, 50, 40],
};

let iosSwitch: HTMLLabelElement | null = null;

/** iOS 18+ Safari has no Vibration API, but toggling a native switch input ticks the Taptic Engine. */
function iosTick() {
  if (!iosSwitch) {
    const label = document.createElement("label");
    label.setAttribute("aria-hidden", "true");
    label.style.cssText = "position:fixed;width:1px;height:1px;opacity:0;pointer-events:none;overflow:hidden;left:-9px;top:0";
    const input = document.createElement("input");
    input.type = "checkbox";
    input.setAttribute("switch", "");
    input.tabIndex = -1;
    label.appendChild(input);
    document.body.appendChild(label);
    iosSwitch = label;
  }
  iosSwitch.click();
}

function vibrate(kind: FeedbackKind) {
  const pattern = vibrations[kind];
  if (pattern === undefined) return;
  if (typeof navigator.vibrate === "function") {
    navigator.vibrate(pattern);
    return;
  }
  if (/iP(hone|ad|od)/.test(navigator.userAgent)) {
    iosTick();
    if (Array.isArray(pattern) && pattern.length > 2) window.setTimeout(iosTick, 90);
  }
}

/* ---------------- Bursts ---------------- */

export type Origin = Element | { x: number; y: number } | null | undefined;

function point(origin: Origin) {
  if (!origin) return { x: window.innerWidth / 2, y: Math.min(140, window.innerHeight / 3) };
  if ("getBoundingClientRect" in origin) {
    const rect = origin.getBoundingClientRect();
    return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
  }
  return origin;
}

function areaColor(origin: Origin) {
  const element = origin && "getBoundingClientRect" in origin ? origin : document.documentElement;
  const style = getComputedStyle(element);
  return (
    style.getPropertyValue("--area").trim() ||
    getComputedStyle(document.documentElement).getPropertyValue("--primary").trim() ||
    "#6c4df5"
  );
}

export function burst(origin: Origin, options: Partial<Omit<BurstDetail, "x" | "y">> = {}) {
  if (typeof window === "undefined" || reducedMotion()) return;
  const at = point(origin);
  const detail: BurstDetail = {
    x: at.x,
    y: at.y,
    color: options.color ?? areaColor(origin),
    count: options.count ?? 14,
    spread: options.spread ?? "ring",
  };
  window.dispatchEvent(new CustomEvent<BurstDetail>(burstEvent, { detail }));
}

/* ---------------- Entry point ---------------- */

let lastKind: FeedbackKind | null = null;
let lastAt = 0;
const lastPlayed = new Map<FeedbackKind, number>();
let lastActivation = 0;

/** Called on real activations (click, Enter, submit) so errors only buzz in answer to one. */
export function noteActivation() {
  lastActivation = Date.now();
}

/** True when the person activated something in the last `ms`. */
export function activatedWithin(ms: number) {
  return Date.now() - lastActivation < ms;
}

/** True when one of `kinds` played in the last `ms` — lets a popup stay quiet after a check already chimed. */
export function firedRecently(kinds: readonly FeedbackKind[], ms = 900) {
  return lastKind !== null && kinds.includes(lastKind) && Date.now() - lastAt < ms;
}

export function feedback(kind: FeedbackKind, origin?: Origin) {
  if (typeof window === "undefined") return;
  if (kind !== "tap" && kind !== "select") {
    lastKind = kind;
    lastAt = Date.now();
  }
  try {
    const settings = getFeedbackSettings();
    // "Complete remaining" can flip ten checks in one render: one chime, ten bursts.
    const now = Date.now();
    const quiet = now - (lastPlayed.get(kind) ?? 0) < 140;
    lastPlayed.set(kind, now);
    if (quiet) {
      if (kind === "check") burst(origin, { count: 12 });
      return;
    }
    if (settings.sound) {
      const notes = sounds[kind];
      if (notes) play(notes);
    }
    if (settings.haptics) vibrate(kind);
    if (kind === "check") burst(origin, { count: 12 });
    if (kind === "success") burst(origin, { count: 22 });
    if (kind === "celebrate") burst(origin, { count: 70, spread: "confetti" });
  } catch {
    /* feedback is decoration; never let it throw */
  }
}

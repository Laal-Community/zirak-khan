// Sound, music and vibration for Zirak Khan. Everything is synthesised with the Web Audio API, so the game
// ships no audio files, works offline and the music is our own: a slow, rubab-like melody over a soft drone,
// in a scale that sounds at home in Afghan folk music. Settings come from the save (see Settings.tsx).
import { Haptics, ImpactStyle } from "@capacitor/haptics";
import { Capacitor } from "@capacitor/core";

export interface AudioSettings {
  sfx: boolean;
  sfxVolume: number; // 0..1
  music: boolean;
  musicVolume: number; // 0..1
  vibrate: boolean;
}

export const DEFAULT_AUDIO: AudioSettings = { sfx: true, sfxVolume: 0.7, music: true, musicVolume: 0.4, vibrate: true };

type Ctx = AudioContext;
let ctx: Ctx | null = null;
let sfxBus: GainNode | null = null;
let musicBus: GainNode | null = null;
let settings: AudioSettings = { ...DEFAULT_AUDIO };
let musicTimer: number | undefined;
let musicOn = false;
let nextBar = 0;
let bar = 0;

function audio(): Ctx | null {
  if (ctx) return ctx;
  const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  sfxBus = ctx.createGain();
  musicBus = ctx.createGain();
  sfxBus.connect(ctx.destination);
  musicBus.connect(ctx.destination);
  apply();
  return ctx;
}

function apply() {
  if (!ctx || !sfxBus || !musicBus) return;
  const t = ctx.currentTime;
  sfxBus.gain.setTargetAtTime(settings.sfx ? settings.sfxVolume * 0.6 : 0, t, 0.05);
  musicBus.gain.setTargetAtTime(settings.music ? settings.musicVolume * 0.35 : 0, t, 0.3);
}

export function setAudioSettings(s: AudioSettings) {
  settings = s;
  apply();
  if (s.music && s.musicVolume > 0) startMusic();
  else stopMusic();
}

/** Browsers start audio only after a tap: call on the first pointer event. */
export function unlockAudio() {
  const c = audio();
  if (c && c.state === "suspended") void c.resume();
  if (settings.music && settings.musicVolume > 0) startMusic();
}

// ---------- notes ----------
const hz = (midi: number) => 440 * 2 ** ((midi - 69) / 12);

/** A plucked string: bright attack, quick decay, a little body. */
function pluck(bus: GainNode, midi: number, when: number, len: number, vol: number, bright = 1) {
  const c = ctx!;
  const o1 = c.createOscillator();
  const o2 = c.createOscillator();
  const f = c.createBiquadFilter();
  const g = c.createGain();
  o1.type = "triangle";
  o2.type = "sawtooth";
  o1.frequency.value = hz(midi);
  o2.frequency.value = hz(midi) * 1.003;
  f.type = "lowpass";
  f.frequency.setValueAtTime(2400 * bright, when);
  f.frequency.exponentialRampToValueAtTime(500, when + len);
  g.gain.setValueAtTime(0.0001, when);
  g.gain.exponentialRampToValueAtTime(vol, when + 0.008);
  g.gain.exponentialRampToValueAtTime(0.0001, when + len);
  const g2 = c.createGain();
  g2.gain.value = 0.25;
  o1.connect(f);
  o2.connect(g2).connect(f);
  f.connect(g).connect(bus);
  o1.start(when);
  o2.start(when);
  o1.stop(when + len + 0.05);
  o2.stop(when + len + 0.05);
}

function tone(bus: GainNode, freq: number, when: number, len: number, vol: number, type: OscillatorType = "sine", slideTo?: number) {
  const c = ctx!;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, when);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, when + len);
  g.gain.setValueAtTime(0.0001, when);
  g.gain.exponentialRampToValueAtTime(vol, when + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, when + len);
  o.connect(g).connect(bus);
  o.start(when);
  o.stop(when + len + 0.05);
}

// ---------- sound effects ----------
export type Sfx = "letter" | "word" | "golden" | "bonus" | "wrong" | "hint" | "win" | "tap";

export function sfx(name: Sfx, step = 0) {
  if (!settings.sfx || settings.sfxVolume <= 0) return;
  const c = audio();
  if (!c || !sfxBus) return;
  const t = c.currentTime + 0.01;
  const b = sfxBus;
  switch (name) {
    case "tap":
      tone(b, 660, t, 0.06, 0.25, "triangle");
      break;
    case "letter": // rises with each letter of the word being traced
      pluck(b, 69 + [0, 2, 3, 5, 7, 8, 10][Math.min(step, 6)], t, 0.25, 0.35);
      break;
    case "word":
      [69, 73, 76].forEach((m, i) => pluck(b, m, t + i * 0.07, 0.5, 0.35));
      break;
    case "golden":
      [69, 73, 76, 81].forEach((m, i) => pluck(b, m, t + i * 0.08, 0.7, 0.38, 1.4));
      tone(b, hz(93), t + 0.3, 0.6, 0.08, "sine");
      break;
    case "bonus":
      tone(b, 1320, t, 0.12, 0.2, "square");
      tone(b, 1760, t + 0.08, 0.25, 0.18, "square");
      break;
    case "wrong":
      tone(b, 180, t, 0.25, 0.35, "sawtooth", 110);
      break;
    case "hint":
      tone(b, 880, t, 0.35, 0.2, "sine", 1320);
      break;
    case "win":
      [69, 72, 73, 76, 77, 81].forEach((m, i) => pluck(b, m, t + i * 0.09, 0.9, 0.35, 1.2));
      break;
  }
}

// ---------- vibration ----------
export function buzz(kind: "light" | "medium" | "heavy" = "light") {
  if (!settings.vibrate) return;
  if (Capacitor.isNativePlatform()) {
    const style = kind === "heavy" ? ImpactStyle.Heavy : kind === "medium" ? ImpactStyle.Medium : ImpactStyle.Light;
    void Haptics.impact({ style }).catch(() => {});
    return;
  }
  navigator.vibrate?.(kind === "heavy" ? [30, 40, 30] : kind === "medium" ? 22 : 8);
}

// ---------- music ----------
// A scale with a raised third over the tonic (like Hijaz), common in the region's folk tunes. A = 57.
const SCALE = [0, 1, 4, 5, 7, 8, 10, 12, 13, 16];
const ROOT = 57;
const BEAT = 0.42; // seconds; slow and calm
// Phrases of scale steps (-1 = rest). Each bar is 8 eighth notes; the tune walks through them in turn.
const PHRASES = [
  [4, -1, 3, 2, 1, -1, 2, -1],
  [0, -1, 1, 2, 3, 2, 1, -1],
  [2, 3, 4, -1, 5, 4, 3, -1],
  [4, 3, 2, 1, 2, -1, 0, -1],
  [7, -1, 6, 5, 4, -1, 5, 4],
  [3, 2, 3, 4, 2, -1, 1, -1],
  [0, 1, 2, -1, 1, 0, -1, -1],
  [4, -1, 4, 5, 6, 5, 4, -1],
];

function scheduleBar(at: number) {
  if (!musicBus) return;
  const phrase = PHRASES[bar % PHRASES.length];
  const eighth = BEAT / 2;
  // drone: tonic and fifth, low and soft, one long note per bar
  tone(musicBus, hz(ROOT - 12), at, eighth * 8 + 0.4, 0.12, "triangle");
  tone(musicBus, hz(ROOT - 5), at, eighth * 8 + 0.4, 0.05, "sine");
  // daf-like heartbeat on beats 1 and 3
  for (const k of [0, 4]) tone(musicBus, 90, at + k * eighth, 0.18, 0.18, "sine", 50);
  phrase.forEach((step, i) => {
    if (step < 0) return;
    const swing = i % 2 ? 0.02 : 0;
    pluck(musicBus!, ROOT + SCALE[step], at + i * eighth + swing, eighth * 2.4, 0.22, 0.9);
    // the rubab's sympathetic strings: a soft octave echo on strong beats
    if (i % 4 === 0) pluck(musicBus!, ROOT + 12 + SCALE[step], at + i * eighth + 0.01, eighth * 3, 0.05, 0.6);
  });
  bar++;
}

function loop() {
  if (!ctx || !musicOn) return;
  while (nextBar < ctx.currentTime + 1.5) {
    scheduleBar(nextBar);
    nextBar += (BEAT / 2) * 8;
  }
}

export function startMusic() {
  const c = audio();
  if (!c || musicOn || c.state !== "running") return;
  musicOn = true;
  nextBar = c.currentTime + 0.2;
  loop();
  musicTimer = window.setInterval(loop, 400);
}

export function stopMusic() {
  musicOn = false;
  window.clearInterval(musicTimer);
}

// Silence the music while the app is in the background.
if (typeof document !== "undefined") {
  document.addEventListener("visibilitychange", () => {
    if (!ctx) return;
    if (document.hidden) void ctx.suspend();
    else void ctx.resume().then(() => settings.music && startMusic());
  });
}

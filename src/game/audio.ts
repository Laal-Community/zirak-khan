// Sound, music and vibration for Zirak Khan. Everything is synthesised with the Web Audio API, so the game
// ships no audio files, works offline and the music is our own: a slow, rubab-like melody over a soft drone,
// in a scale that sounds at home in Afghan folk music. Settings come from the save (see Settings.tsx).
import { Haptics, ImpactStyle } from "@capacitor/haptics";
import { Capacitor } from "@capacitor/core";

export type TrackId = "rubab" | "dambura" | "tula" | "all";

export interface AudioSettings {
  sfx: boolean;
  sfxVolume: number; // 0..1
  music: boolean;
  musicVolume: number; // 0..1
  vibrate: boolean;
  /** Which tune plays; "all" moves from one to the next every few minutes. */
  track: TrackId;
}

export const DEFAULT_AUDIO: AudioSettings = { sfx: true, sfxVolume: 0.7, music: true, musicVolume: 0.4, vibrate: true, track: "all" };

type Ctx = AudioContext;
let ctx: Ctx | null = null;
let sfxBus: GainNode | null = null;
let musicBus: GainNode | null = null;
let settings: AudioSettings = { ...DEFAULT_AUDIO };
let musicTimer: number | undefined;
let musicOn = false;
let nextBar = 0;
let bar = 0;
let restartMusic = false;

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
  if (s.track !== settings.track) restartMusic = true;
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

let noiseBuf: AudioBuffer | null = null;
function noise(): AudioBuffer {
  if (noiseBuf) return noiseBuf;
  const c = ctx!;
  noiseBuf = c.createBuffer(1, c.sampleRate, c.sampleRate);
  const d = noiseBuf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  return noiseBuf;
}

/** A short filtered noise burst (the slap of a drum, the breath of a flute). */
function hiss(bus: GainNode, when: number, len: number, vol: number, freq: number, q = 1) {
  const c = ctx!;
  const src = c.createBufferSource();
  src.buffer = noise();
  const f = c.createBiquadFilter();
  f.type = "bandpass";
  f.frequency.value = freq;
  f.Q.value = q;
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, when);
  g.gain.exponentialRampToValueAtTime(vol, when + 0.004);
  g.gain.exponentialRampToValueAtTime(0.0001, when + len);
  src.connect(f).connect(g).connect(bus);
  src.start(when, Math.random() * 0.5);
  src.stop(when + len + 0.05);
}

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
// Three tunes, each led by an instrument loved across Afghanistan:
//   rubab   the plucked rubab with tabla, in a Hijaz-like mode
//   dambura the strummed two-string dambura in a lilting six-beat rhythm
//   tula    the tula (wooden flute) floating over a soft harmonium
// Every tune is built from short hand-written phrases. Each bar picks a phrase by its place in the song form,
// then varies it a little (a neighbour note, a grace note, an octave, a rest) with a seeded random number, and
// every new round of the form gets a new seed. So the tune stays recognisable but never plays the same twice.

let seed = 1;
const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

interface Tune {
  name: string;
  root: number;
  scale: number[];
  beat: number; // seconds per eighth note
  steps: number; // eighth notes per bar
  form: string; // which phrase family each bar uses
  phrases: Record<string, number[][]>; // scale degrees, -1 = rest, 7+ = next octave
  play: (bus: GainNode, at: number, bar: number[], b: number) => void;
}

const deg = (t: Tune, d: number) => t.root + 12 * Math.floor(d / t.scale.length) + t.scale[((d % t.scale.length) + t.scale.length) % t.scale.length];

function vary(p: number[], amount: number): number[] {
  return p.map((d, i) => {
    if (d < 0) return rand() < amount * 0.3 ? p[(i + 1) % p.length] : d;
    const r = rand();
    if (r < amount * 0.35) return d + (rand() < 0.5 ? -1 : 1);
    if (r < amount * 0.45) return -1;
    return d;
  });
}

// tabla: low bayan with a pitch glide, high dayan ring and slap
function tabla(bus: GainNode, at: number, stroke: "dha" | "na" | "tin" | "ge", vol = 1) {
  if (stroke === "dha" || stroke === "ge") tone(bus, 95, at, 0.35, 0.22 * vol, "sine", 60);
  if (stroke === "dha" || stroke === "na") {
    tone(bus, 410, at, 0.22, 0.07 * vol, "sine");
    hiss(bus, at, 0.05, 0.06 * vol, 2500, 2);
  }
  if (stroke === "tin") {
    tone(bus, 520, at, 0.12, 0.05 * vol, "triangle");
    hiss(bus, at, 0.03, 0.04 * vol, 4000, 3);
  }
}

// harmonium: three reedy notes, slow to swell
function harmonium(bus: GainNode, at: number, len: number, notes: number[], vol: number) {
  const c = ctx!;
  const f = c.createBiquadFilter();
  f.type = "lowpass";
  f.frequency.value = 1100;
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, at);
  g.gain.linearRampToValueAtTime(vol, at + len * 0.3);
  g.gain.linearRampToValueAtTime(0.0001, at + len);
  f.connect(g).connect(bus);
  for (const m of notes) {
    const o = c.createOscillator();
    o.type = "sawtooth";
    o.frequency.value = hz(m) * (1 + (Math.random() - 0.5) * 0.002);
    o.connect(f);
    o.start(at);
    o.stop(at + len + 0.05);
  }
}

// tula: a breathy flute with gentle vibrato that grows as the note holds
function flute(bus: GainNode, midi: number, at: number, len: number, vol: number) {
  const c = ctx!;
  const o = c.createOscillator();
  const lfo = c.createOscillator();
  const lg = c.createGain();
  const g = c.createGain();
  o.type = "sine";
  o.frequency.setValueAtTime(hz(midi) * 0.985, at);
  o.frequency.exponentialRampToValueAtTime(hz(midi), at + 0.08);
  lfo.frequency.value = 5.2;
  lg.gain.setValueAtTime(0, at);
  lg.gain.linearRampToValueAtTime(hz(midi) * 0.012, at + len * 0.7);
  lfo.connect(lg).connect(o.frequency);
  g.gain.setValueAtTime(0.0001, at);
  g.gain.linearRampToValueAtTime(vol, at + 0.09);
  g.gain.setValueAtTime(vol, at + len * 0.75);
  g.gain.linearRampToValueAtTime(0.0001, at + len);
  o.connect(g).connect(bus);
  o.start(at);
  lfo.start(at);
  o.stop(at + len + 0.05);
  lfo.stop(at + len + 0.05);
  hiss(bus, at, Math.min(0.25, len), vol * 0.25, hz(midi) * 2, 0.8);
}

const TUNES: Record<Exclude<TrackId, "all">, Tune> = {
  rubab: {
    name: "رباب",
    root: 57,
    scale: [0, 1, 4, 5, 7, 8, 11],
    beat: 0.21,
    steps: 8,
    form: "AABA CCBA AABD",
    phrases: {
      A: [[4, -1, 3, 2, 1, -1, 2, -1], [0, -1, 1, 2, 3, 2, 1, -1], [2, 3, 4, -1, 3, 2, 1, -1]],
      B: [[4, 5, 6, 5, 4, -1, 3, -1], [7, -1, 6, 5, 4, 5, 4, -1], [5, 4, 3, 4, 2, -1, 1, -1]],
      C: [[7, 8, 7, 6, 5, -1, 6, 5], [9, -1, 8, 7, 6, 7, 5, -1]],
      D: [[2, 1, 0, -1, 1, 0, -1, -1], [3, 2, 1, 0, -1, -1, 0, -1]],
    },
    play(bus, at, notes, b) {
      const e = this.beat;
      // drone on the open strings, once per bar
      tone(bus, hz(this.root - 12), at, e * 8 + 0.3, 0.07, "triangle");
      // tabla theka over eight eighths: dha dhin dhin dha | dha tin tin na
      const theka: ("dha" | "na" | "tin" | "ge" | null)[] = ["dha", null, "tin", "na", "dha", "ge", "tin", "na"];
      theka.forEach((s, i) => s && tabla(bus, at + i * e, s, i === 0 ? 1.1 : 0.8));
      notes.forEach((d, i) => {
        if (d < 0) return;
        const t = at + i * e + (i % 2 ? 0.012 : 0);
        pluck(bus, deg(this, d), t, e * 2.6, 0.2, 0.95);
        if (i % 4 === 0) pluck(bus, deg(this, d) + 12, t + 0.008, e * 3.5, 0.04, 0.55); // sympathetic strings
        if (b % 3 === 2 && i === 6 && rand() < 0.5) pluck(bus, deg(this, d + 1), t - 0.05, 0.12, 0.08); // grace note
      });
    },
  },
  dambura: {
    name: "دمبوره",
    root: 50,
    scale: [0, 2, 3, 5, 7, 9, 10],
    beat: 0.19,
    steps: 12,
    form: "AABB AACB",
    phrases: {
      A: [[4, 4, 3, 4, -1, 2, 3, 3, 2, 1, -1, 0], [0, 2, 2, 3, -1, 4, 4, 3, 2, 3, -1, 2]],
      B: [[7, 7, 6, 5, -1, 4, 5, 5, 4, 3, -1, 2], [5, 4, 5, 6, -1, 7, 6, 5, 4, 3, -1, 4]],
      C: [[2, 2, 1, 0, -1, 1, 2, 1, 0, -1, -1, 0], [4, 3, 2, 1, -1, 0, 1, 0, -1, -1, 0, -1]],
    },
    play(bus, at, notes) {
      const e = this.beat;
      notes.forEach((d, i) => {
        const t = at + i * e;
        const accent = i % 3 === 0;
        // the drone string is struck with every stroke, the melody string carries the tune
        pluck(bus, this.root - 12 + 7, t, e * 1.6, accent ? 0.06 : 0.035, 0.7);
        if (d >= 0) {
          pluck(bus, deg(this, d) - 12, t + 0.006, e * (accent ? 2.2 : 1.6), accent ? 0.2 : 0.14, 1.1);
          if (accent && rand() < 0.15) pluck(bus, deg(this, d) - 12, t + e * 0.5, e * 0.8, 0.08, 1.1); // quick flick
        }
        if (accent) hiss(bus, t, 0.04, 0.05, 1800, 1.5); // the nail on the wood
      });
      tone(bus, 80, at, 0.3, 0.12, "sine", 55); // a soft frame-drum heartbeat on the first beat
      tone(bus, 80, at + 6 * e, 0.3, 0.08, "sine", 55);
    },
  },
  tula: {
    name: "توله",
    root: 62,
    scale: [0, 2, 3, 5, 7, 8, 10],
    beat: 0.3,
    steps: 8,
    form: "ABAC ABDC",
    phrases: {
      A: [[4, -1, -1, 3, 2, -1, 3, -1], [0, -1, 2, -1, 3, -1, -1, -1]],
      B: [[5, -1, 4, 3, 4, -1, -1, -1], [7, -1, -1, 6, 5, -1, 4, -1]],
      C: [[3, -1, 2, -1, 1, -1, 0, -1], [2, -1, -1, 1, 0, -1, -1, -1]],
      D: [[7, -1, 8, -1, 7, 6, 5, -1], [9, -1, -1, 8, 7, -1, -1, -1]],
    },
    play(bus, at, notes, b) {
      const e = this.beat;
      // harmonium chord on the tonic or the fourth, changing every two bars
      const chord = b % 4 < 2 ? [this.root - 12, this.root - 5, this.root] : [this.root - 7, this.root - 2, this.root + 3];
      harmonium(bus, at, e * 8 + 0.6, chord, 0.05);
      // a flute note lasts until the next one starts
      notes.forEach((d, i) => {
        if (d < 0) return;
        let len = 1;
        while (i + len < notes.length && notes[i + len] < 0) len++;
        flute(bus, deg(this, d), at + i * e, e * len * 0.98, 0.16);
      });
      if (b % 2 === 0) tone(bus, 70, at, 0.5, 0.08, "sine", 50);
    },
  },
};

export const TRACKS: { id: TrackId; name: string }[] = [
  { id: "all", name: "هر سه، پشت سر هم" },
  { id: "rubab", name: "رباب و طبله" },
  { id: "dambura", name: "دمبوره" },
  { id: "tula", name: "توله و هارمونیه" },
];

const ORDER: Exclude<TrackId, "all">[] = ["rubab", "dambura", "tula"];
const BARS_PER_TUNE_IN_ALL = 48; // about two to three minutes each before moving on

function current(): Tune {
  if (settings.track !== "all") return TUNES[settings.track];
  return TUNES[ORDER[Math.floor(bar / BARS_PER_TUNE_IN_ALL) % ORDER.length]];
}

function scheduleBar(at: number): number {
  const t = current();
  const form = t.form.replace(/\s/g, "");
  const pos = bar % form.length;
  if (pos === 0) seed = 1 + ((bar * 7919 + Math.floor(Math.random() * 1e6)) % 2147483646); // a new round, a new seed
  const family = t.phrases[form[pos]];
  const phrase = family[Math.floor(rand() * family.length)];
  const round = Math.floor(bar / form.length);
  const notes = vary(phrase, round === 0 && pos < 2 ? 0 : 0.35);
  t.play(musicBus!, at, notes, bar);
  bar++;
  return t.beat * t.steps;
}

function loop() {
  if (!ctx || !musicOn || !musicBus) return;
  while (nextBar < ctx.currentTime + 1.5) nextBar += scheduleBar(nextBar);
}

export function startMusic() {
  const c = audio();
  if (!c || c.state !== "running") return;
  if (musicOn && !restartMusic) return;
  stopMusic();
  restartMusic = false;
  musicOn = true;
  bar = 0;
  nextBar = c.currentTime + 0.3;
  loop();
  musicTimer = window.setInterval(loop, 400);
}

export function stopMusic() {
  musicOn = false;
  window.clearInterval(musicTimer);
}

/** Play the start of a tune for a few seconds (the settings sheet's preview). */
export function previewTrack(id: TrackId) {
  if (!settings.music) return;
  settings = { ...settings, track: id };
  restartMusic = true;
  startMusic();
}

// Silence the music while the app is in the background.
if (typeof document !== "undefined") {
  document.addEventListener("visibilitychange", () => {
    if (!ctx) return;
    if (document.hidden) void ctx.suspend();
    else void ctx.resume().then(() => settings.music && startMusic());
  });
}

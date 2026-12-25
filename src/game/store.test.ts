import { describe, expect, it } from "vitest";
import { fresh, load } from "./store";

const mem = (m: Record<string, string>) => ({ getItem: (k: string) => m[k] ?? null });

describe("save", () => {
  it("starts fresh", () => {
    expect(load(mem({}))).toEqual(fresh());
  });
  it("keeps coins and words from v0.1 but starts the new road at level 1", () => {
    const s = load(mem({ "zirak-khan:v1": JSON.stringify({ unlocked: 20, coins: 340, words: ["دیگ"], done: [1, 2] }) }));
    expect(s.coins).toBe(340);
    expect(s.words).toEqual(["دیگ"]);
    expect(s.unlocked).toBe(1);
    expect(s.done).toEqual([]);
  });
});

describe("audio settings", () => {
  it("fills in sound, music and vibration for older saves and keeps the player's choices", () => {
    const old = load(mem({ "zirak-khan:v2": JSON.stringify({ unlocked: 3, coins: 10 }) }));
    expect(old.audio).toEqual({ sfx: true, sfxVolume: 0.7, music: true, musicVolume: 0.4, vibrate: true, track: "all" });
    const mine = load(mem({ "zirak-khan:v2": JSON.stringify({ unlocked: 3, audio: { music: false, vibrate: false } }) }));
    expect(mine.audio.music).toBe(false);
    expect(mine.audio.vibrate).toBe(false);
    expect(mine.audio.sfx).toBe(true);
  });
});

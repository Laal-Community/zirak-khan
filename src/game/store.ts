import { useCallback, useEffect, useState } from "react";
import type { LevelProgress, SaveState } from "./types";
import { START_COINS } from "./engine";
import { DEFAULT_AUDIO } from "./audio";

const KEY = "zirak-khan:v2";
const OLD = "zirak-khan:v1";

export const fresh = (): SaveState => ({
  unlocked: 1, coins: START_COINS, progress: {}, done: [], words: [], sayings: [], welcomed: [], audio: { ...DEFAULT_AUDIO },
  daily: {}, dailyDone: [], golden: [], stamps: {}, events: {}, eventDone: [], reminder: { on: false, hour: 18 }, badgesSeen: [],
});
export const emptyProgress = (): LevelProgress => ({ found: [], bonus: [], revealed: [] });

export function load(storage: Pick<Storage, "getItem"> = localStorage): SaveState {
  try {
    const s = JSON.parse(storage.getItem(KEY) ?? "null");
    if (s && typeof s.unlocked === "number") return { ...fresh(), ...s, audio: { ...DEFAULT_AUDIO, ...s.audio }, reminder: { ...fresh().reminder, ...s.reminder } };
    // v0.1 had 33 different levels: keep the coins and the words found, start the new road from level 1.
    const o = JSON.parse(storage.getItem(OLD) ?? "null");
    if (o && typeof o.coins === "number") return { ...fresh(), coins: o.coins, words: Array.isArray(o.words) ? o.words : [] };
  } catch {
    /* a broken save starts over */
  }
  return fresh();
}

export function useSave() {
  const [save, setSave] = useState<SaveState>(() => load());
  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(save));
    } catch {
      /* private mode: play without saving */
    }
  }, [save]);
  const update = useCallback((f: (s: SaveState) => SaveState) => setSave((s) => f(s)), []);
  return [save, update] as const;
}

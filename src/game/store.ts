import { useCallback, useEffect, useState } from "react";
import type { LevelProgress, SaveState } from "./types";
import { START_COINS } from "./engine";

const KEY = "zirak-khan:v1";

export const fresh = (): SaveState => ({ unlocked: 1, coins: START_COINS, progress: {}, done: [], words: [] });
export const emptyProgress = (): LevelProgress => ({ found: [], bonus: [], revealed: [] });

function load(): SaveState {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) ?? "null");
    if (s && typeof s.unlocked === "number") return { ...fresh(), ...s };
  } catch {
    /* a broken save starts over */
  }
  return fresh();
}

export function useSave() {
  const [save, setSave] = useState<SaveState>(load);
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

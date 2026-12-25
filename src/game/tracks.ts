import type { Level, LevelProgress, SaveState } from "./types";
import { LEVEL_COINS } from "./engine";
import { giftFor } from "./cheers";
import { chapterFor } from "./data";
import { dayKey, streak } from "./calendar";
import { DAILY_COINS, streakBonus } from "./daily";
import { EVENT_COINS } from "./events";

/** Where a level's progress lives and what finishing it pays: the road, the daily puzzle or a seasonal event. */
export interface Track {
  get: (s: SaveState) => LevelProgress | undefined;
  isDone: (s: SaveState) => boolean;
  /** Stores the progress; `finished` is true at the moment the level is completed. */
  put: (s: SaveState, p: LevelProgress, finished: boolean) => SaveState;
}

export const mainTrack = (level: Level): Track => ({
  get: (s) => s.progress[level.id],
  isDone: (s) => s.done.includes(level.id),
  put: (s, p, finished) => {
    const n: SaveState = { ...s, progress: { ...s.progress, [level.id]: p } };
    if (!finished) return n;
    const done = [...s.done, level.id];
    const stamps = { ...s.stamps };
    const c = chapterFor(level.id);
    if (c && !stamps[c.id]) {
      const set = new Set(done);
      let all = true;
      for (let id = c.first; id < c.first + c.count && all; id++) all = set.has(id);
      if (all) stamps[c.id] = dayKey();
    }
    return { ...n, coins: n.coins + LEVEL_COINS + giftFor(done.length), done, unlocked: Math.max(s.unlocked, level.id + 1), stamps };
  },
});

export const dailyCoins = (dailyDone: string[], day: string) => DAILY_COINS + streakBonus(streak(dailyDone, day));

export const dailyTrack = (day: string): Track => ({
  get: (s) => s.daily[day],
  isDone: (s) => s.dailyDone.includes(day),
  put: (s, p, finished) => {
    const n: SaveState = { ...s, daily: { ...s.daily, [day]: p } };
    if (!finished) return n;
    const dailyDone = [...s.dailyDone, day];
    return { ...n, dailyDone, coins: n.coins + dailyCoins(dailyDone, day) };
  },
});

export const eventTrack = (key: string, id: number): Track => ({
  get: (s) => s.events[key]?.[id],
  isDone: (s) => s.eventDone.includes(`${key}:${id}`),
  put: (s, p, finished) => {
    const n: SaveState = { ...s, events: { ...s.events, [key]: { ...s.events[key], [id]: p } } };
    if (!finished) return n;
    return { ...n, eventDone: [...s.eventDone, `${key}:${id}`], coins: n.coins + EVENT_COINS };
  },
});

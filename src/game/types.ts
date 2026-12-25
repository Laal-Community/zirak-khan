import type { AudioSettings } from "./audio";

export type Dir = "h" | "v";

/** One answer on the crossword. Horizontal words run right to left on screen (col 0 is the rightmost cell). */
export interface Placed {
  word: string;
  row: number;
  col: number;
  dir: Dir;
}

export interface DariNote {
  /** The word Iranian Persian uses for the same thing. */
  iran: string;
  en: string;
  /** Record id in Laal-Community/dataset-dari-persian-differences. */
  source: string;
}

/** A meaning from Vajehkadeh: a Dari definition, or an English gloss until one is written. */
export interface Meaning {
  fa?: string;
  en?: string;
}

/** A proverb or idiom from Laal-Community/dataset-proverbs-idioms. */
export interface Saying {
  id: string;
  text: string;
  meaning: string;
}

export interface Level {
  id: number;
  /** A real village or city of the chapter's province (dataset-afghanistan-cities-villages). */
  place: string;
  letters: string[];
  words: Placed[];
  /** Other real words the letters spell; each pays a coin. */
  bonus: string[];
  /** The Dari word the wheel is made of, when the level is built on one. */
  golden?: string;
  /** Dari words in this level and their Iranian equivalents. */
  dari?: Record<string, DariNote>;
  /** Iranian word -> the Dari word, for the "in Dari we say" note. */
  iran?: Record<string, string>;
  mean?: Record<string, Meaning>;
  /** Zirak Khan shares this saying after the level. */
  saying?: Saying;
}

export interface Chapter {
  id: string;
  /** The province. */
  name: string;
  capital: string;
  region: string;
  /** Id of the chapter's first level; its levels are first .. first + count - 1. */
  first: number;
  count: number;
  saying: Saying;
}

export interface LevelProgress {
  found: string[];
  bonus: string[];
  revealed: string[];
}

export interface SaveState {
  /** Highest level the player has opened. */
  unlocked: number;
  coins: number;
  progress: Record<number, LevelProgress>;
  done: number[];
  /** Every answer the player found, in the order found. */
  words: string[];
  /** The sayings Zirak Khan has shared, newest last. */
  sayings: Saying[];
  /** Chapters whose welcome the player has seen. */
  welcomed: string[];
  /** Sound effects, music and vibration. */
  audio: AudioSettings;
  /** Daily puzzle progress, by Kabul day ("2026-12-25"). */
  daily: Record<string, LevelProgress>;
  /** Kabul days whose daily puzzle was solved. */
  dailyDone: string[];
  /** Golden Dari words the player has found. */
  golden: string[];
  /** Passport stamps: province id -> Kabul day it was finished. */
  stamps: Record<string, string>;
  /** Seasonal event progress: event key ("yalda-1405") -> level id -> progress. */
  events: Record<string, Record<number, LevelProgress>>;
  /** Finished seasonal levels as "eventKey:levelId". */
  eventDone: string[];
  /** A daily reminder on the phone, scheduled on the device. */
  reminder: { on: boolean; hour: number };
  /** Badges the player has already been told about. */
  badgesSeen: string[];
}

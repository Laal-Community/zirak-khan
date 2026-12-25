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

export interface Level {
  id: number;
  chapter: string;
  /** The Dari word the level is built around; its letters make the wheel. */
  golden: string;
  letters: string[];
  words: Placed[];
  /** Other real words the letters spell; each pays a coin. */
  bonus: string[];
  /** Dari words in this level and their Iranian equivalents. */
  dari: Record<string, DariNote>;
  /** Iranian word -> the Dari word, for the "in Dari we say" note. */
  iran: Record<string, string>;
}

export interface Chapter {
  id: string;
  name: string;
  levels: number;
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
}

import type { Level, LevelProgress, Placed } from "./types";

export const HINT_COST = 25;
export const BONUS_COINS = 1;
export const LEVEL_COINS = 10;
export const START_COINS = 100;

export const key = (r: number, c: number) => `${r},${c}`;

export function cellsOf(p: Placed): string[] {
  return [...p.word].map((_, i) => (p.dir === "h" ? key(p.row, p.col + i) : key(p.row + i, p.col)));
}

export interface Cell {
  key: string;
  row: number;
  col: number;
  letter: string;
}

export function grid(level: Level): { cells: Cell[]; rows: number; cols: number } {
  const map = new Map<string, Cell>();
  for (const p of level.words) {
    [...p.word].forEach((letter, i) => {
      const row = p.dir === "h" ? p.row : p.row + i;
      const col = p.dir === "h" ? p.col + i : p.col;
      map.set(key(row, col), { key: key(row, col), row, col, letter });
    });
  }
  const cells = [...map.values()];
  return {
    cells,
    rows: Math.max(...cells.map((c) => c.row)) + 1,
    cols: Math.max(...cells.map((c) => c.col)) + 1,
  };
}

/** Cells the player can see: those of found words and the ones a hint opened. */
export function shown(level: Level, prog: LevelProgress): Set<string> {
  const s = new Set(prog.revealed);
  for (const p of level.words) if (prog.found.includes(p.word)) cellsOf(p).forEach((k) => s.add(k));
  return s;
}

export type Verdict = "answer" | "again" | "bonus" | "bonus-again" | "wrong";

export function judge(level: Level, prog: LevelProgress, word: string): Verdict {
  if (level.words.some((p) => p.word === word)) return prog.found.includes(word) ? "again" : "answer";
  if (level.bonus.includes(word)) return prog.bonus.includes(word) ? "bonus-again" : "bonus";
  return "wrong";
}

/** Answers whose every cell is visible count as found (a hint can finish a word). */
export function completeByCells(level: Level, prog: LevelProgress): string[] {
  const s = shown(level, prog);
  return level.words.filter((p) => !prog.found.includes(p.word) && cellsOf(p).every((k) => s.has(k))).map((p) => p.word);
}

/** A hidden cell to open, chosen from the shortest unfinished answer so the hint helps most. */
export function hintCell(level: Level, prog: LevelProgress, rand = Math.random): string | null {
  const s = shown(level, prog);
  const open = level.words
    .filter((p) => !prog.found.includes(p.word))
    .sort((a, b) => a.word.length - b.word.length)
    .map((p) => cellsOf(p).filter((k) => !s.has(k)))
    .find((ks) => ks.length > 0);
  if (!open) return null;
  return open[Math.floor(rand() * open.length)];
}

export const isComplete = (level: Level, prog: LevelProgress) => level.words.every((p) => prog.found.includes(p.word));

export function shuffle<T>(xs: T[], rand = Math.random): T[] {
  const a = [...xs];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** The word on Vajehkadeh, Laal's Dari dictionary. The game links nowhere else. */
export const VAJEHKADEH = "https://laal-community.github.io/vajehkadeh/";
export const vajehkadeh = (word: string) => `${VAJEHKADEH}?q=${encodeURIComponent(word)}`;

const FA = "۰۱۲۳۴۵۶۷۸۹";
export const fa = (n: number | string) => String(n).replace(/\d/g, (d) => FA[Number(d)]);

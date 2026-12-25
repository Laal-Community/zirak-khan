import raw from "../data/levels.json";
import type { Chapter, Level } from "./types";

const data = raw as unknown as { chapters: Chapter[]; levels: Level[] };

export const CHAPTERS: Chapter[] = data.chapters;
export const LEVELS: Level[] = data.levels;
export const level = (id: number): Level | undefined => LEVELS.find((l) => l.id === id);
export const chapterOf = (id: number): Chapter | undefined => {
  const l = level(id);
  return l && CHAPTERS.find((c) => c.id === l.chapter);
};
/** 1-based position of a level inside its chapter. */
export const indexInChapter = (id: number): number => {
  const l = level(id);
  if (!l) return 0;
  return LEVELS.filter((x) => x.chapter === l.chapter && x.id <= id).length;
};
/** Every Dari word in the game with its Iranian equivalent. */
export const DARI_NOTES = Object.assign({}, ...LEVELS.map((l) => l.dari)) as Level["dari"];

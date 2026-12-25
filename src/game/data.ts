import index from "../data/index.json";
import type { Chapter, Level } from "./types";

const data = index as unknown as { total: number; chapters: Chapter[] };

export const CHAPTERS: Chapter[] = data.chapters;
export const TOTAL = data.total;

/** Each chapter's levels live in their own file and load only when needed (thousands of levels stay light). */
const files = import.meta.glob<{ default: { id: string; levels: Level[] } }>("../data/chapters/*.json");
const cache = new Map<string, Level[]>();

export const chapterFor = (id: number): Chapter | undefined =>
  CHAPTERS.find((c) => id >= c.first && id < c.first + c.count);

export async function loadChapter(c: Chapter): Promise<Level[]> {
  const hit = cache.get(c.id);
  if (hit) return hit;
  const load = files[`../data/chapters/${c.id}.json`];
  if (!load) throw new Error(`no levels for ${c.id}`);
  const levels = (await load()).default.levels;
  cache.set(c.id, levels);
  return levels;
}

export async function loadLevel(id: number): Promise<Level | undefined> {
  const c = chapterFor(id);
  if (!c) return undefined;
  return (await loadChapter(c))[id - c.first];
}

/** The level if its chapter is already loaded, so screens can draw at once. */
export function cachedLevel(id: number): Level | undefined {
  const c = chapterFor(id);
  return c ? cache.get(c.id)?.[id - c.first] : undefined;
}

/** 1-based position of a level inside its chapter. */
export const indexInChapter = (id: number): number => {
  const c = chapterFor(id);
  return c ? id - c.first + 1 : 0;
};

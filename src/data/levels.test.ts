import { describe, expect, it } from "vitest";
import { readFileSync, readdirSync } from "node:fs";
import { CHAPTERS, TOTAL } from "../game/data";
import { cellsOf, key } from "../game/engine";
import type { Level } from "../game/types";

const dir = new URL("./chapters/", import.meta.url);
const byChapter = new Map<string, Level[]>(
  readdirSync(dir).map((f) => {
    const d = JSON.parse(readFileSync(new URL(f, dir), "utf8")) as { id: string; levels: Level[] };
    return [d.id, d.levels];
  }),
);
const ALL = CHAPTERS.flatMap((c) => byChapter.get(c.id) ?? []);

const counts = (w: string) => [...w].reduce<Record<string, number>>((m, c) => ((m[c] = (m[c] ?? 0) + 1), m), {});
const formable = (w: string, letters: string[]) => {
  const pool = counts(letters.join(""));
  return Object.entries(counts(w)).every(([c, n]) => (pool[c] ?? 0) >= n);
};

/** Problems with one level, as text, so a failure names the level and the word. */
function problems(l: Level): string[] {
  const out: string[] = [];
  const answers = l.words.map((p) => p.word);
  if (l.words.length < 3) out.push("fewer than 3 answers");
  if (new Set(answers).size !== answers.length) out.push("an answer twice");
  if (!answers.some((w) => w.length === l.letters.length)) out.push("no answer uses every letter");
  if (l.golden && !answers.includes(l.golden)) out.push(`golden ${l.golden} is not an answer`);
  if (l.golden && !l.dari?.[l.golden]) out.push(`golden ${l.golden} has no Dari note`);
  for (const w of [...answers, ...l.bonus]) if (!formable(w, l.letters)) out.push(`${w} not on the wheel`);
  for (const b of l.bonus) if (answers.includes(b)) out.push(`${b} is answer and bonus`);
  const cell = new Map<string, string>();
  for (const p of l.words)
    cellsOf(p).forEach((k, i) => {
      const had = cell.get(k);
      if (had && had !== p.word[i]) out.push(`${p.word} crosses badly at ${k}`);
      cell.set(k, p.word[i]);
    });
  for (const p of l.words) {
    const before = p.dir === "h" ? key(p.row, p.col - 1) : key(p.row - 1, p.col);
    const after = p.dir === "h" ? key(p.row, p.col + p.word.length) : key(p.row + p.word.length, p.col);
    if (cell.has(before) || cell.has(after)) out.push(`${p.word} runs into another word`);
  }
  if (!l.place) out.push("no place name");
  return out.map((x) => `level ${l.id}: ${x}`);
}

describe("levels", () => {
  it("has thousands of levels across the 34 provinces, numbered without gaps", () => {
    expect(CHAPTERS).toHaveLength(34);
    expect(TOTAL).toBeGreaterThanOrEqual(3000);
    expect(ALL).toHaveLength(TOTAL);
    ALL.forEach((l, i) => expect(l.id).toBe(i + 1));
    let first = 1;
    for (const c of CHAPTERS) {
      expect(c.first).toBe(first);
      expect(byChapter.get(c.id)).toHaveLength(c.count);
      first += c.count;
    }
  });

  it("starts with Kabul and short wheels", () => {
    expect(CHAPTERS[0].name).toBe("کابل");
    const early = ALL.slice(0, 40).map((l) => l.letters.length);
    expect(Math.max(...early)).toBeLessThanOrEqual(5);
  });

  it("never repeats a wheel", () => {
    const seen = new Set(ALL.map((l) => [...l.letters].sort().join("")));
    expect(seen.size).toBe(ALL.length);
  });

  it("has only clean levels", () => {
    expect(ALL.flatMap(problems)).toEqual([]);
  });

  it("gives every chapter a saying from Laal's proverbs", () => {
    for (const c of CHAPTERS) expect(c.saying.text.length).toBeGreaterThan(3);
  });
});

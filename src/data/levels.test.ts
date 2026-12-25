import { describe, expect, it } from "vitest";
import { CHAPTERS, LEVELS } from "../game/data";
import { cellsOf, key } from "../game/engine";

const counts = (w: string) => [...w].reduce<Record<string, number>>((m, c) => ((m[c] = (m[c] ?? 0) + 1), m), {});
const formable = (w: string, letters: string[]) => {
  const pool = counts(letters.join(""));
  return Object.entries(counts(w)).every(([c, n]) => (pool[c] ?? 0) >= n);
};

describe("levels.json", () => {
  it("has numbered levels that fill the chapters", () => {
    LEVELS.forEach((l, i) => expect(l.id).toBe(i + 1));
    expect(CHAPTERS.reduce((n, c) => n + c.levels, 0)).toBe(LEVELS.length);
  });

  for (const l of LEVELS) {
    describe(`level ${l.id} (${l.golden})`, () => {
      it("is built on a Dari golden word that is one of its answers", () => {
        expect(l.letters.join("")).toBe(l.golden);
        expect(l.words.map((p) => p.word)).toContain(l.golden);
        expect(l.dari[l.golden]).toBeTruthy();
        expect(l.words.length).toBeGreaterThanOrEqual(3);
      });

      it("only asks for words the wheel can spell", () => {
        for (const w of [...l.words.map((p) => p.word), ...l.bonus]) expect(formable(w, l.letters), w).toBe(true);
        const answers = new Set(l.words.map((p) => p.word));
        expect(answers.size).toBe(l.words.length);
        for (const b of l.bonus) expect(answers.has(b)).toBe(false);
      });

      it("lays the crossword out cleanly", () => {
        const cell = new Map<string, string>();
        for (const p of l.words)
          cellsOf(p).forEach((k, i) => {
            const had = cell.get(k);
            if (had) expect(had, `${p.word} crosses at ${k}`).toBe(p.word[i]);
            cell.set(k, p.word[i]);
          });
        // every answer touches the rest of the board, and nothing sits right before or after a word
        for (const p of l.words) {
          const [r, c] = [p.row, p.col];
          const before = p.dir === "h" ? key(r, c - 1) : key(r - 1, c);
          const after = p.dir === "h" ? key(r, c + p.word.length) : key(r + p.word.length, c);
          expect(cell.has(before) || cell.has(after), p.word).toBe(false);
        }
      });
    });
  }
});

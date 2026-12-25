import { describe, expect, it } from "vitest";
import { completeByCells, fa, grid, hintCell, isComplete, judge, shown, vajehkadeh } from "./engine";
import kabul from "../data/chapters/kab.json";
import type { Level } from "./types";
import { emptyProgress } from "./store";

const l = (kabul as unknown as { levels: Level[] }).levels.find((x) => x.bonus.length > 0)!;

describe("engine", () => {
  it("judges answers, bonus words and misses", () => {
    const p = emptyProgress();
    const answer = l.words[1].word;
    expect(judge(l, p, answer)).toBe("answer");
    expect(judge(l, { ...p, found: [answer] }, answer)).toBe("again");
    expect(judge(l, p, l.bonus[0])).toBe("bonus");
    expect(judge(l, { ...p, bonus: [l.bonus[0]] }, l.bonus[0])).toBe("bonus-again");
    expect(judge(l, p, "ققق")).toBe("wrong");
  });

  it("finishes a word once hints open all its cells", () => {
    let p = emptyProgress();
    for (let i = 0; i < 60 && !isComplete(l, p); i++) {
      const k = hintCell(l, p, () => 0);
      if (!k) break;
      p = { ...p, revealed: [...p.revealed, k] };
      p = { ...p, found: [...p.found, ...completeByCells(l, p)] };
    }
    expect(isComplete(l, p)).toBe(true);
    expect(hintCell(l, p)).toBeNull();
    expect(shown(l, p).size).toBe(grid(l).cells.length);
  });

  it("formats Dari digits and links only to Laal's Vajehkadeh", () => {
    expect(fa(125)).toBe("۱۲۵");
    expect(vajehkadeh("کچالو")).toBe("https://laal-community.github.io/vajehkadeh/?q=%DA%A9%DA%86%D8%A7%D9%84%D9%88");
  });
});

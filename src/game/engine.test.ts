import { describe, expect, it } from "vitest";
import { completeByCells, fa, grid, hintCell, isComplete, judge, shown, vajehyab } from "./engine";
import { level } from "./data";
import { emptyProgress } from "./store";

const l = level(5)!; // زردک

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
    for (let i = 0; i < 40 && !isComplete(l, p); i++) {
      const k = hintCell(l, p, () => 0);
      if (!k) break;
      p = { ...p, revealed: [...p.revealed, k] };
      p = { ...p, found: [...p.found, ...completeByCells(l, p)] };
    }
    expect(isComplete(l, p)).toBe(true);
    expect(hintCell(l, p)).toBeNull();
    expect(shown(l, p).size).toBe(grid(l).cells.length);
  });

  it("formats Dari digits and Vajehyab links", () => {
    expect(fa(125)).toBe("۱۲۵");
    expect(vajehyab("کچالو")).toBe("https://vajehyab.com/?q=%DA%A9%DA%86%D8%A7%D9%84%D9%88");
  });
});

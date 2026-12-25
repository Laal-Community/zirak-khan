import { describe, expect, it } from "vitest";
import { merge } from "./cloud";
import { fresh } from "./store";

describe("cloud merge", () => {
  it("keeps everything from both devices", () => {
    const phone = { ...fresh(), unlocked: 12, coins: 300, done: [1, 2, 3], words: ["سر", "تر"], welcomed: ["kab"],
      progress: { 12: { found: ["آب"], bonus: [], revealed: [] } } };
    const web = { ...fresh(), unlocked: 8, coins: 420, done: [1, 4], words: ["دل", "سر"], welcomed: ["kab", "par"],
      sayings: [{ id: "pi-1", text: "t", meaning: "m" }], progress: { 12: { found: ["آب", "با"], bonus: ["اب"], revealed: [] } } };
    const m = merge(phone, web);
    expect(m.unlocked).toBe(12);
    expect(m.coins).toBe(420);
    expect(m.done).toEqual([1, 2, 3, 4]);
    expect(new Set(m.words)).toEqual(new Set(["سر", "تر", "دل"]));
    expect(m.welcomed).toEqual(["kab", "par"]);
    expect(m.sayings).toHaveLength(1);
    expect(m.progress[12].found).toEqual(["آب", "با"]);
    expect(m.audio).toEqual(phone.audio);
  });
  it("leaves the local save alone when the cloud has nothing", () => {
    const s = fresh();
    expect(merge(s, null)).toBe(s);
  });
});

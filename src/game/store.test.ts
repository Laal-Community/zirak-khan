import { describe, expect, it } from "vitest";
import { fresh, load } from "./store";

const mem = (m: Record<string, string>) => ({ getItem: (k: string) => m[k] ?? null });

describe("save", () => {
  it("starts fresh", () => {
    expect(load(mem({}))).toEqual(fresh());
  });
  it("keeps coins and words from v0.1 but starts the new road at level 1", () => {
    const s = load(mem({ "zirak-khan:v1": JSON.stringify({ unlocked: 20, coins: 340, words: ["دیگ"], done: [1, 2] }) }));
    expect(s.coins).toBe(340);
    expect(s.words).toEqual(["دیگ"]);
    expect(s.unlocked).toBe(1);
    expect(s.done).toEqual([]);
  });
});

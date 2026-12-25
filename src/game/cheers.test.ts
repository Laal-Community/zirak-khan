import { describe, expect, it } from "vitest";
import { CHEER_COUNT, cheer, giftFor } from "./cheers";

describe("cheers", () => {
  it("never repeats a line for over a thousand levels", () => {
    expect(CHEER_COUNT).toBeGreaterThan(1000);
    const seen = new Set<string>();
    for (let n = 1; n <= CHEER_COUNT; n++) {
      const c = cheer(n);
      seen.add(`${c.title} ${c.line}`);
    }
    expect(seen.size).toBe(CHEER_COUNT);
  });
  it("changes both the opener and the wish from one level to the next", () => {
    for (let n = 1; n < 200; n++) {
      expect(cheer(n).title).not.toBe(cheer(n + 1).title);
      expect(cheer(n).line).not.toBe(cheer(n + 1).line);
    }
  });
  it("brings a gift every fifth level", () => {
    expect(giftFor(5)).toBe(15);
    expect(giftFor(10)).toBe(30);
    expect(giftFor(7)).toBe(0);
  });
});

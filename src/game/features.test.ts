import { describe, expect, it } from "vitest";
import { addDays, afDate, bestStreak, dayKey, streak } from "./calendar";
import { dailyLevelId } from "./daily";
import { activeEvent, eventLevelIds } from "./events";
import { BADGES, earned } from "./badges";
import { FACTS, finishedChapters } from "./passport";
import { CHAPTERS, TOTAL } from "./data";
import { fresh } from "./store";
import { merge } from "./cloud";
import { squares, shareText } from "./share";
import { dailyTrack, mainTrack } from "./tracks";
import type { Level } from "./types";

describe("calendar", () => {
  it("counts days in Kabul time", () => {
    // 20:00 UTC on Dec 24 is already Dec 25 in Kabul (UTC+4:30).
    expect(dayKey(new Date(Date.UTC(2026, 11, 24, 20)))).toBe("2026-12-25");
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
    expect(afDate("2026-12-25")).toBe("۴ جدی ۱۴۰۵");
  });
  it("keeps a streak alive until today is over", () => {
    const done = ["2026-12-20", "2026-12-22", "2026-12-23", "2026-12-24"];
    expect(streak(done, "2026-12-24")).toBe(3);
    expect(streak(done, "2026-12-25")).toBe(3);
    expect(streak(done, "2026-12-26")).toBe(0);
    expect(bestStreak(done)).toBe(3);
  });
});

describe("daily puzzle", () => {
  it("is the same for everyone on a day and changes the next day", () => {
    const a = dailyLevelId("2026-12-25");
    expect(a).toBe(dailyLevelId("2026-12-25"));
    expect(a).toBeGreaterThan(0);
    expect(a).toBeLessThanOrEqual(TOTAL);
    const week = new Set(Array.from({ length: 7 }, (_, i) => dailyLevelId(addDays("2026-12-25", i))));
    expect(week.size).toBeGreaterThan(5);
  });
  it("pays once and keeps its progress apart from the road", () => {
    const level = { id: 500, words: [{ word: "سر", row: 0, col: 0, dir: "h" }], letters: [], bonus: [], place: "" } as unknown as Level;
    const t = dailyTrack("2026-12-25");
    const s1 = t.put(fresh(), { found: ["سر"], bonus: [], revealed: [] }, true);
    expect(s1.dailyDone).toEqual(["2026-12-25"]);
    expect(s1.coins).toBeGreaterThan(fresh().coins);
    expect(s1.progress[500]).toBeUndefined();
    expect(mainTrack(level).isDone(s1)).toBe(false);
  });
});

describe("seasonal events", () => {
  it("knows Yalda, Nowruz and the Eids", () => {
    expect(activeEvent("2026-12-21")?.event.id).toBe("yalda");
    expect(activeEvent("2027-03-21")?.event.id).toBe("nowruz");
    expect(activeEvent("2027-03-21")?.key).toBe("nowruz-1406");
    expect(activeEvent("2026-07-15")).toBeNull();
    expect(activeEvent("2026-07-15", "eid-adha")?.event.id).toBe("eid-adha");
  });
  it("gives seven different levels per event", () => {
    const ids = eventLevelIds("yalda-1405");
    expect(new Set(ids).size).toBe(7);
    expect(ids.every((id) => id >= 1 && id <= TOTAL)).toBe(true);
  });
});

describe("passport and badges", () => {
  it("has a fact for every province", () => {
    for (const c of CHAPTERS) expect(FACTS[c.id], c.id).toBeTruthy();
  });
  it("stamps a province when its last level is done", () => {
    const c = CHAPTERS[0];
    const s = { ...fresh(), done: Array.from({ length: c.count - 1 }, (_, i) => c.first + i) };
    expect(finishedChapters(s)).toEqual([]);
    const last = { id: c.first + c.count - 1 } as Level;
    const after = mainTrack(last).put(s, { found: [], bonus: [], revealed: [] }, true);
    expect(finishedChapters(after)).toEqual([c.id]);
    expect(Object.keys(after.stamps)).toEqual([c.id]);
    expect(earned(after).map((b) => b.id)).toContain("stamp-1");
  });
  it("earns golden and streak badges", () => {
    const s = { ...fresh(), golden: Array.from({ length: 10 }, (_, i) => `w${i}`), dailyDone: Array.from({ length: 7 }, (_, i) => addDays("2026-12-01", i)) };
    const ids = earned(s).map((b) => b.id);
    expect(ids).toContain("golden-10");
    expect(ids).toContain("streak-7");
    expect(ids).not.toContain("golden-50");
    expect(BADGES.length).toBeGreaterThanOrEqual(9);
  });
});

describe("cloud merge", () => {
  it("keeps daily, golden words, stamps and events from both devices", () => {
    const a = { ...fresh(), dailyDone: ["2026-12-24"], golden: ["داکتر"], stamps: { kab: "2026-12-20" } };
    const b = { ...fresh(), dailyDone: ["2026-12-25"], golden: ["بوت"], eventDone: ["yalda-1405:9"] };
    const m = merge(a, b);
    expect(m.dailyDone).toEqual(["2026-12-24", "2026-12-25"]);
    expect(m.golden.sort()).toEqual(["بوت", "داکتر"].sort());
    expect(m.stamps.kab).toBe("2026-12-20");
    expect(m.eventDone).toEqual(["yalda-1405:9"]);
  });
});

describe("share", () => {
  it("draws a Wordle-style grid: gold for Dari words, grey for hints", () => {
    const level = {
      id: 1, place: "پغمان", letters: [], bonus: [],
      words: [{ word: "بوت", row: 0, col: 0, dir: "h" }, { word: "تو", row: 0, col: 2, dir: "v" }],
      dari: { بوت: { iran: "کفش", en: "shoe", source: "x" } },
    } as unknown as Level;
    const rows = squares(level, { found: ["بوت"], bonus: [], revealed: ["1,2"] });
    expect(rows).toEqual([["gold", "gold", "gold"], ["found", "hint"]]);
    const text = shareText({ title: "معمای روزانه", sub: "۴ جدی", rows, img: "", place: "پغمان" });
    expect(text).toContain("🟨🟨🟨");
    expect(text).toContain("zirak-khan.vercel.app");
  });
});

import type { SaveState } from "./types";
import { bestStreak } from "./calendar";
import { finishedChapters } from "./passport";
import { EVENT_LEVELS } from "./events";

export interface Badge {
  id: string;
  icon: string;
  name: string;
  goal: number;
  /** What earns it, e.g. "۱۰۰ واژهٔ اضافه". */
  what: string;
  value: (s: SaveState) => number;
}

const sumBonus = (s: SaveState) =>
  Object.values(s.progress).reduce((n, p) => n + p.bonus.length, 0) +
  Object.values(s.daily ?? {}).reduce((n, p) => n + p.bonus.length, 0) +
  Object.values(s.events ?? {}).reduce((n, e) => n + Object.values(e).reduce((m, p) => m + p.bonus.length, 0), 0);

const noHint = (s: SaveState) => s.done.filter((id) => (s.progress[id]?.revealed.length ?? 0) === 0).length;

const eventsFinished = (s: SaveState) => {
  const per = new Map<string, number>();
  for (const e of s.eventDone ?? []) {
    const k = e.slice(0, e.lastIndexOf(":"));
    per.set(k, (per.get(k) ?? 0) + 1);
  }
  return [...per.values()].filter((n) => n >= EVENT_LEVELS).length;
};

export const BADGES: Badge[] = [
  { id: "bonus-100", icon: "⭐", name: "شکارچی واژه", goal: 100, what: "۱۰۰ واژهٔ اضافه", value: sumBonus },
  { id: "nohint-10", icon: "🧠", name: "بی‌راهنما", goal: 10, what: "۱۰ مرحله بدون راهنما", value: noHint },
  { id: "golden-10", icon: "🏅", name: "واژه‌های طلایی", goal: 10, what: "۱۰ واژهٔ طلایی دری", value: (s) => s.golden.length },
  { id: "golden-50", icon: "👑", name: "گنج دری", goal: 50, what: "۵۰ واژهٔ طلایی دری", value: (s) => s.golden.length },
  { id: "streak-7", icon: "🔥", name: "یک هفته پشت هم", goal: 7, what: "۷ روز پشت هم معمای روزانه", value: (s) => bestStreak(s.dailyDone) },
  { id: "daily-30", icon: "🧩", name: "معماباز", goal: 30, what: "۳۰ معمای روزانه", value: (s) => s.dailyDone.length },
  { id: "stamp-1", icon: "🛂", name: "اولین مهر", goal: 1, what: "تمام کردن یک ولایت", value: (s) => finishedChapters(s).length },
  { id: "stamp-10", icon: "🗺️", name: "جهانگرد", goal: 10, what: "مهر ۱۰ ولایت در پاسپورت", value: (s) => finishedChapters(s).length },
  { id: "season-1", icon: "🎉", name: "جشن‌ساز", goal: 1, what: "همهٔ مرحله‌های یک رویداد فصلی", value: eventsFinished },
];

export const earned = (s: SaveState): Badge[] => BADGES.filter((b) => b.value(s) >= b.goal);

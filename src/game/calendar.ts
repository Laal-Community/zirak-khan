// Days are counted in Kabul time, so the daily puzzle changes at the same moment for every player.

export const ZONE = "Asia/Kabul";

const parts = (d: Date, calendar: string) => {
  const p = new Intl.DateTimeFormat(`en-u-ca-${calendar}-nu-latn`, { timeZone: ZONE, year: "numeric", month: "numeric", day: "numeric" }).formatToParts(d);
  const n = (t: string) => Number(p.find((x) => x.type === t)?.value);
  return { year: n("year"), month: n("month"), day: n("day") };
};

/** "2026-12-25": the Kabul day a moment falls on. */
export function dayKey(d: Date = new Date()): string {
  const { year, month, day } = parts(d, "gregory");
  return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

/** Noon of a day key, so it stays the same day in every time zone. */
export const dateOf = (key: string): Date => {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d, 8)); // 08:00 UTC is 12:30 in Kabul
};

export const addDays = (key: string, n: number): string => {
  const d = dateOf(key);
  d.setUTCDate(d.getUTCDate() + n);
  return dayKey(d);
};

/** The solar Hijri date (Afghan months: حمل، ثور، ...). */
export const solar = (d: Date) => parts(d, "persian");
/** The lunar Hijri date, for the two Eids. */
export const lunar = (d: Date) => parts(d, "islamic-umalqura");

const AF_MONTHS = ["حمل", "ثور", "جوزا", "سرطان", "اسد", "سنبله", "میزان", "عقرب", "قوس", "جدی", "دلو", "حوت"];
export const afMonth = (m: number) => AF_MONTHS[m - 1];

/** "۴ جدی ۱۴۰۵" */
export function afDate(key: string, withYear = true): string {
  const { year, month, day } = solar(dateOf(key));
  const fa = (n: number) => String(n).replace(/\d/g, (x) => "۰۱۲۳۴۵۶۷۸۹"[Number(x)]);
  return `${fa(day)} ${afMonth(month)}${withYear ? ` ${fa(year)}` : ""}`;
}

/** Days in a row with a solved puzzle, ending today (or yesterday, while today is still open). */
export function streak(done: string[], today: string = dayKey()): number {
  const set = new Set(done);
  let d = set.has(today) ? today : addDays(today, -1);
  let n = 0;
  while (set.has(d)) {
    n++;
    d = addDays(d, -1);
  }
  return n;
}

/** The longest run of solved days ever. */
export function bestStreak(done: string[]): number {
  const days = [...new Set(done)].sort();
  let best = 0;
  let run = 0;
  for (let i = 0; i < days.length; i++) {
    run = i > 0 && addDays(days[i - 1], 1) === days[i] ? run + 1 : 1;
    best = Math.max(best, run);
  }
  return best;
}

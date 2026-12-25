import { TOTAL } from "./data";

export const DAILY_COINS = 25;
/** Five more coins for each day of the streak, up to a week. */
export const streakBonus = (streak: number) => Math.min(streak, 7) * 5;

/** A small stable hash, so every player gets the same number for the same text. */
export function hash(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** The daily puzzle is one of the road's levels past the first easy ones, the same for everyone that day. */
export function dailyLevelId(day: string, total: number = TOTAL): number {
  const from = Math.min(200, Math.floor(total / 3));
  return from + (hash(`daily:${day}`) % (total - from)) + 1;
}

import { dateOf, dayKey, lunar, solar } from "./calendar";
import { hash } from "./daily";
import { TOTAL } from "./data";

export type EventId = "nowruz" | "yalda" | "eid-fitr" | "eid-adha";

export interface SeasonEvent {
  id: EventId;
  name: string;
  emoji: string;
  greeting: string;
  /** Colours for the event's banner. */
  color: string;
}

export const EVENTS: Record<EventId, SeasonEvent> = {
  nowruz: { id: "nowruz", name: "نوروز", emoji: "🌷", greeting: "نوروزتان پیروز! سال نو با هفت مرحلهٔ ویژه.", color: "#4f7a3a" },
  yalda: { id: "yalda", name: "شب یلدا", emoji: "🍉", greeting: "درازترین شب سال است؛ کنار صندلی، هفت معمای یلدایی.", color: "#a3322a" },
  "eid-fitr": { id: "eid-fitr", name: "عید رمضان", emoji: "🌙", greeting: "عید مبارک! هفت مرحلهٔ عیدی برای تو.", color: "#1f4e8c" },
  "eid-adha": { id: "eid-adha", name: "عید قربان", emoji: "🐑", greeting: "عید قربان مبارک! هفت مرحلهٔ ویژه.", color: "#b47b1c" },
};

export const EVENT_LEVELS = 7;
export const EVENT_COINS = 20;

export interface ActiveEvent {
  event: SeasonEvent;
  /** One key per year, e.g. "yalda-1405". */
  key: string;
}

/** The event whose days include this day, if any. */
export function activeEvent(day: string = dayKey(), force?: string | null): ActiveEvent | null {
  const d = dateOf(day);
  const s = solar(d);
  const l = lunar(d);
  if (force && force in EVENTS) return { event: EVENTS[force as EventId], key: `${force}-${s.year}` };
  // Nowruz: the last days of Hoot through the 13th of Hamal.
  if ((s.month === 12 && s.day >= 25) || (s.month === 1 && s.day <= 13))
    return { event: EVENTS.nowruz, key: `nowruz-${s.month === 12 ? s.year + 1 : s.year}` };
  // Yalda is the night of 30 Qaws; the event runs from a few days before until a week after.
  if ((s.month === 9 && s.day >= 25) || (s.month === 10 && s.day <= 7))
    return { event: EVENTS.yalda, key: `yalda-${s.year}` };
  if (l.month === 10 && l.day <= 7) return { event: EVENTS["eid-fitr"], key: `eid-fitr-${l.year}` };
  if (l.month === 12 && l.day >= 10 && l.day <= 16) return { event: EVENTS["eid-adha"], key: `eid-adha-${l.year}` };
  return null;
}

/** The event's seven levels, the same for every player that year. */
export function eventLevelIds(key: string, total: number = TOTAL): number[] {
  const ids: number[] = [];
  for (let i = 0; ids.length < EVENT_LEVELS; i++) {
    const id = (hash(`${key}:${i}`) % total) + 1;
    if (!ids.includes(id)) ids.push(id);
  }
  return ids;
}

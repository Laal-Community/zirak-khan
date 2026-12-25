import type { SaveState } from "../game/types";
import { addDays, afDate, afMonth, bestStreak, dateOf, solar, streak } from "../game/calendar";
import { fa } from "../game/engine";
import { DAILY_COINS, streakBonus } from "../game/daily";

/** Today's puzzle, the streak and the last four weeks as a small calendar. */
export function Daily({ save, today, onPlay, onShare, onBack }: {
  save: SaveState; today: string; onPlay: () => void; onShare: () => void; onBack: () => void;
}) {
  const solved = save.dailyDone.includes(today);
  const now = streak(save.dailyDone, today);
  const best = bestStreak(save.dailyDone);
  const done = new Set(save.dailyDone);
  const started = Boolean(save.daily[today]?.found.length);
  // Four weeks ending this Saturday-started week, so today sits in the last row.
  const weekday = (dateOf(today).getUTCDay() + 1) % 7; // Saturday = 0
  const end = addDays(today, 6 - weekday);
  const days = Array.from({ length: 28 }, (_, i) => addDays(end, i - 27));
  const prize = DAILY_COINS + streakBonus(solved ? now : now + 1);
  return (
    <div className="screen daily">
      <header className="bar">
        <button className="icon" onClick={onBack} aria-label="برگشت">‹</button>
        <div className="title">معمای روزانه<small>{afDate(today)}</small></div>
        <div />
      </header>

      <div className="daily-card">
        <div className="daily-flame" aria-label={`${fa(now)} روز پشت هم`}>
          <span aria-hidden="true">🔥</span>
          <strong>{fa(now)}</strong>
          <small>روز پشت هم</small>
        </div>
        <p className="sub">یک جدول برای همه، هر روز تازه. بهترین زنجیره‌ات: {fa(best)} روز</p>
        {solved ? (
          <>
            <p className="daily-solved">✅ معمای امروز را حل کردی! فردا دوباره بیا.</p>
            <button className="primary big" onClick={onShare}>📤 اشتراک نتیجه</button>
          </>
        ) : (
          <button className="primary big" onClick={onPlay}>
            {started ? "ادامهٔ معمای امروز" : "حل معمای امروز"}
            <small><span className="coin" /> {fa(prize)} سکه جایزه</small>
          </button>
        )}
      </div>

      <section className="mini-cal" aria-label="تقویم معماها">
        <h2 className="mini-head">{afMonth(solar(dateOf(today)).month)} · ۲۸ روز گذشته</h2>
        <div className="cal-grid">
          {["ش", "ی", "د", "س", "چ", "پ", "ج"].map((d) => <span key={d} className="cal-head">{d}</span>)}
          {days.map((d) => (
            <span
              key={d}
              className={`cal-day${done.has(d) ? " on" : ""}${d === today ? " today" : ""}${d > today ? " later" : ""}`}
              aria-label={`${afDate(d, false)}${done.has(d) ? "، حل شد" : ""}`}
            >
              {fa(solar(dateOf(d)).day)}
            </span>
          ))}
        </div>
      </section>
    </div>
  );
}

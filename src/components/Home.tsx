import { useState } from "react";
import type { SaveState } from "../game/types";
import type { View } from "../App";
import { CHAPTERS, TOTAL, chapterFor, indexInChapter } from "../game/data";
import { CAST } from "../game/cast";
import { fa } from "../game/engine";
import { LAAL_LOGO, LAAL_URL } from "../game/laal";
import { HOME_PLACE } from "../game/places";
import { useInstall } from "../game/install";
import { AccountChip, type Sync } from "./Account";
import { Coins } from "./Coins";
import { InstallCard } from "./InstallPrompt";
import type { ActiveEvent } from "../game/events";
import { streak } from "../game/calendar";

interface Props {
  save: SaveState;
  go: (v: View) => void;
  onSettings: () => void;
  onCoins: () => void;
  sync: Sync;
  onAccount: () => void;
  season: ActiveEvent | null;
  today: string;
}

/** The first screen: fits on one phone screen, over a famous place that changes each time the game opens. */
export function Home({ save, go, onSettings, onCoins, sync, onAccount, season, today }: Props) {
  const solvedToday = save.dailyDone.includes(today);
  const days = streak(save.dailyDone, today);
  const next = Math.min(save.unlocked, TOTAL);
  const ch = chapterFor(next);
  const chapterNo = ch ? CHAPTERS.indexOf(ch) + 1 : 1;
  const inst = useInstall();
  const [howTo, setHowTo] = useState(false);
  return (
    <div className="screen home" style={{ ["--backdrop" as string]: `url(${HOME_PLACE.img})` }}>
      <div className="home-top">
        <div className="row">
          <Coins value={save.coins} onTap={onCoins} />
          <AccountChip sync={sync} onOpen={onAccount} />
        </div>
        <div className="row">
          {inst.available && (
            <button className="chip-btn install-chip" onClick={async () => { if (!(inst.canPrompt && (await inst.install()))) setHowTo(true); }}>
              📲 نصب
            </button>
          )}
          <button className="chip-btn" onClick={onSettings} aria-label="تنظیمات">⚙️</button>
          <button className="chip-btn" onClick={() => go({ name: "about" })}>دربارهٔ بازی</button>
        </div>
      </div>

      <div className="title-plate">
        <h1>زیرک‌خان</h1>
        <p>سفر واژه‌ها در ولایت‌های افغانستان</p>
      </div>
      <div className="place-tag home-place">📍 {HOME_PLACE.name}</div>

      <div className="cast" aria-hidden="true">
        <img className="cast-side" src={CAST.pari.full} alt="" />
        <img className="cast-main" src={CAST.zirak.full} alt="" />
        <img className="cast-side" src={CAST.omid.full} alt="" />
      </div>

      <div className="home-panel">
        <button className="primary big" onClick={() => go({ name: "play", id: next })}>
          {save.done.length ? "ادامهٔ سفر" : "شروع سفر"}
          <small>{ch?.name} · مرحلهٔ {fa(indexInChapter(next))}</small>
        </button>
        <div className="home-progress">
          <span>فصل {fa(chapterNo)} از {fa(CHAPTERS.length)}</span>
          <span>{fa(save.done.length)} از {fa(TOTAL)} مرحله</span>
        </div>
        <div className="home-extras">
          <button className={solvedToday ? "daily-chip solved" : "daily-chip"} onClick={() => go({ name: "daily" })}>
            <span aria-hidden="true">🧩</span>
            <span className="daily-chip-text"><strong>معمای روزانه</strong><small>{solvedToday ? "امروز حل شد ✓" : "یک جدول برای همه"}</small></span>
            <span className="daily-chip-streak" aria-label={`${fa(days)} روز پشت هم`}>🔥 {fa(days)}</span>
          </button>
          {season && (
            <button className="event-chip" style={{ ["--event" as string]: season.event.color }} onClick={() => go({ name: "season" })}>
              <span aria-hidden="true">{season.event.emoji}</span> {season.event.name}
            </button>
          )}
        </div>
        <div className="home-grid">
          <button className="tile-btn" onClick={() => go({ name: "journey" })}>🗺️<span>نقشهٔ سفر</span></button>
          <button className="tile-btn" onClick={() => go({ name: "passport" })}>🛂<span>پاسپورت</span></button>
          <button className="tile-btn" onClick={() => go({ name: "badges" })}>🏅<span>نشان‌ها</span></button>
          <button className="tile-btn" onClick={() => go({ name: "words" })}>📖<span>واژه‌های من</span></button>
          <button className="tile-btn" onClick={() => go({ name: "sayings" })}>📜<span>گفته‌ها</span></button>
          <button className="tile-btn" onClick={() => go({ name: "daily" })}>📅<span>تقویم</span></button>
        </div>
        <a className="laal-credit" href={LAAL_URL} target="_blank" rel="noopener noreferrer">
          <img src={LAAL_LOGO} alt="" width={10} height={21} /> ساخت <strong>لعل کامیونیتی</strong>
        </a>
      </div>
      {howTo && <InstallCard onClose={() => setHowTo(false)} />}
    </div>
  );
}

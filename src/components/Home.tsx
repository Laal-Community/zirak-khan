import type { SaveState } from "../game/types";
import type { View } from "../App";
import { CHAPTERS, TOTAL, chapterFor, indexInChapter } from "../game/data";
import { BACKDROP, CAST } from "../game/cast";
import { fa } from "../game/engine";
import { LAAL_LOGO, LAAL_URL } from "../game/laal";
import { AccountChip, type Sync } from "./Account";

export function Home({ save, go, onSettings, sync, onAccount }: { save: SaveState; go: (v: View) => void; onSettings: () => void; sync: Sync; onAccount: () => void }) {
  const next = Math.min(save.unlocked, TOTAL);
  const ch = chapterFor(next);
  const chapterNo = ch ? CHAPTERS.indexOf(ch) + 1 : 1;
  return (
    <div className="screen home" style={{ ["--backdrop" as string]: `url(${BACKDROP})` }}>
      <div className="home-top">
        <div className="row">
          <div className="coins">{fa(save.coins)} <span className="coin" aria-label="سکه" /></div>
          <AccountChip sync={sync} onOpen={onAccount} />
        </div>
        <div className="row">
          <button className="chip-btn" onClick={onSettings} aria-label="تنظیمات صدا و لرزش">⚙️ تنظیمات</button>
          <button className="chip-btn" onClick={() => go({ name: "about" })}>دربارهٔ بازی</button>
        </div>
      </div>

      <div className="title-plate">
        <h1>زیرک‌خان</h1>
        <p>سفر واژه‌ها در ولایت‌های افغانستان</p>
      </div>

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
        <div className="home-grid">
          <button className="tile-btn" onClick={() => go({ name: "journey" })}>🗺️<span>نقشهٔ سفر</span></button>
          <button className="tile-btn" onClick={() => go({ name: "words" })}>📖<span>واژه‌های من</span></button>
          <button className="tile-btn" onClick={() => go({ name: "sayings" })}>📜<span>گفته‌های زیرک‌خان</span></button>
        </div>
      </div>
      <a className="laal-credit" href={LAAL_URL} target="_blank" rel="noopener noreferrer">
        <img src={LAAL_LOGO} alt="" width={12} height={25} /> ساخت <strong>لعل کامیونیتی</strong> · نسخهٔ {fa(__APP_VERSION__)}
      </a>
    </div>
  );
}

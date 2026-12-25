import type { Chapter } from "../game/types";
import { CAST } from "../game/cast";
import { placeOf } from "../game/places";
import { CHAPTERS } from "../game/data";
import { fa } from "../game/engine";
import { Speech } from "./Speech";

/** The first time the player reaches a province: the children introduce it and Zirak Khan shares a saying. */
export function Welcome({ chapter, onGo, onBack }: { chapter: Chapter; onGo: () => void; onBack: () => void }) {
  const n = CHAPTERS.indexOf(chapter) + 1;
  const guide = n % 2 ? "pari" : "omid";
  return (
    <div className="screen welcome" style={{ ["--backdrop" as string]: `url(${placeOf(chapter.id).img})` }}>
      <header className="bar">
        <button className="icon" onClick={onBack} aria-label="برگشت">‹</button>
        <div className="title">فصل {fa(n)}</div>
        <div />
      </header>
      <div className="scroll-card">
        <div className="ornament" aria-hidden="true">❖</div>
        <h1>{chapter.name}</h1>
        <p className="sub">منطقهٔ {chapter.region} · مرکز ولایت: {chapter.capital} · {fa(chapter.count)} مرحله</p>
        <p className="place-tag">📍 {placeOf(chapter.id).name}</p>
      </div>
      <Speech who={guide}>
        به {chapter.name} خوش آمدی! {n === 1 ? "از همین‌جا سفر را شروع می‌کنیم." : "قریه‌ها و شهرهایش منتظر ما هستند."} هر مرحله نام یک قریه یا شهر همین ولایت را دارد.
      </Speech>
      <Speech who="zirak" big>
        <p className="saying">«{chapter.saying.text}»</p>
        <p className="saying-meaning">{chapter.saying.meaning}</p>
      </Speech>
      <img className="welcome-art" src={CAST.zirak.full} alt="" aria-hidden="true" />
      <button className="primary big" onClick={onGo}>برویم!</button>
    </div>
  );
}

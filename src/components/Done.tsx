import { useEffect } from "react";
import type { Level, SaveState } from "../game/types";
import { LEVEL_COINS, fa, vajehkadeh } from "../game/engine";
import { TOTAL, chapterFor } from "../game/data";
import { CAST, pick, type Who } from "../game/cast";
import { cheer, giftFor } from "../game/cheers";
import { Confetti } from "./Confetti";
import { Speech } from "./Speech";

interface Props {
  level: Level;
  save: SaveState;
  update: (f: (s: SaveState) => SaveState) => void;
  onNext: () => void;
  onHome: () => void;
  onJourney: () => void;
}

/** After a level: a cheer, Zirak Khan's saying when there is one, and every answer with what it means. */
export function Done({ level, save, update, onNext, onHome, onJourney }: Props) {
  const dari = level.dari ?? {};
  const iran = level.iran ?? {};
  const mean = level.mean ?? {};
  const words = level.words.map((p) => p.word).sort((a, b) => Number(!!dari[b]) - Number(!!dari[a]) || b.length - a.length);
  const bonus = save.progress[level.id]?.bonus ?? [];
  const last = level.id === TOTAL;
  const ch = chapterFor(level.id);
  const endOfChapter = ch && level.id === ch.first + ch.count - 1;
  const who: Who = pick(["pari", "omid", "zirak"] as Who[], level.id);
  // n-th finished level: its line is new every time, and every 5th and 10th level brings a gift.
  const n = save.done.indexOf(level.id) + 1 || save.done.length;
  const { title, line } = cheer(n);
  const gift = giftFor(n);

  useEffect(() => {
    const s = level.saying;
    if (s) update((x) => (x.sayings.some((y) => y.id === s.id) ? x : { ...x, sayings: [...x.sayings, s] }));
  }, [level, update]);

  return (
    <div className="screen done">
      <Confetti seed={level.id} />
      <div className="celebrate">
        <div className="rays" aria-hidden="true" />
        <img className="done-art" src={CAST[who].full} alt="" aria-hidden="true" />
      </div>
      <h1 className="cheer-title">{title}</h1>
      <p className="cheer-line">{line}</p>
      <div className="rewards">
        <span className="reward"><span className="coin" /> +{fa(LEVEL_COINS)}</span>
        {bonus.length > 0 && <span className="reward">⭐ {fa(bonus.length)} واژهٔ اضافه</span>}
        <span className="reward">📍 {level.place}</span>
      </div>
      {gift > 0 && (
        <div className="gift">
          <span className="gift-box" aria-hidden="true">🎁</span>
          <div><strong>سورپرایز!</strong> {CAST[who].name} برایت {fa(gift)} سکهٔ هدیه آورد.</div>
        </div>
      )}
      {endOfChapter && <Speech who="omid">ولایت {ch.name} تمام شد! فصل بعد منتظر ماست.</Speech>}
      {level.saying && (
        <Speech who="zirak" big>
          <p className="saying">«{level.saying.text}»</p>
          <p className="saying-meaning">{level.saying.meaning}</p>
        </Speech>
      )}
      <ul className="cards">
        {words.map((w) => {
          const d = dari[w];
          const m = mean[w];
          return (
            <li key={w} className={d ? "card gold" : "card"}>
              <div className="word">
                {w}
                {d && <span className="badge">دری</span>}
              </div>
              {d && <div className="meaning">در فارسی ایران: {d.iran}</div>}
              {m?.fa && <div className="meaning">{m.fa}</div>}
              {!m?.fa && (m?.en || d?.en) && <div className="meaning en" dir="ltr">{m?.en || d?.en}</div>}
              {iran[w] && <div className="meaning">به دری بیشتر: {iran[w]}</div>}
              <a href={vajehkadeh(w)} target="_blank" rel="noopener noreferrer">در واژَکده</a>
            </li>
          );
        })}
      </ul>
      <div className="actions">
        {!last && <button className="primary big" onClick={onNext}>مرحلهٔ بعد</button>}
        {last && <p className="sub">همهٔ {fa(TOTAL)} مرحله را تمام کردی؛ زیرک‌خان به تو افتخار می‌کند!</p>}
        <div className="row">
          <button className="ghost" onClick={onJourney}>نقشهٔ سفر</button>
          <button className="ghost" onClick={onHome}>خانه</button>
        </div>
      </div>
    </div>
  );
}

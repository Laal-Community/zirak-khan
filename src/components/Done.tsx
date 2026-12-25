import { useEffect, useState } from "react";
import type { Level, SaveState } from "../game/types";
import { LEVEL_COINS, fa } from "../game/engine";
import { TOTAL, chapterFor } from "../game/data";
import { CAST, pick, type Who } from "../game/cast";
import { cheer, giftFor } from "../game/cheers";
import { Confetti } from "./Confetti";
import { WordSheet } from "./WordSheet";
import { Speech } from "./Speech";
import { FACTS } from "../game/passport";
import { placeOf } from "../game/places";

interface Props {
  level: Level;
  save: SaveState;
  update: (f: (s: SaveState) => SaveState) => void;
  onNext: () => void;
  onHome: () => void;
  onJourney: () => void;
  onShare: () => void;
  onPassport: () => void;
}

/** After a level: a cheer, Zirak Khan's saying when there is one, and every answer with what it means. */
export function Done({ level, save, update, onNext, onHome, onJourney, onShare, onPassport }: Props) {
  const [open, setOpen] = useState<string | null>(null);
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
      {endOfChapter && ch && (
        <button className="stamp-won" onClick={onPassport}>
          <span className="stamp on big" aria-hidden="true"><span className="stamp-ring" style={{ ["--img" as string]: `url(${placeOf(ch.id).img})` }}><span className="stamp-name">{ch.name}</span></span></span>
          <span className="stamp-won-text">
            <strong>مهر {ch.name} در پاسپورتت خورد!</strong>
            <small>📍 {placeOf(ch.id).name}</small>
            {FACTS[ch.id] && <small>💡 {FACTS[ch.id]}</small>}
          </span>
        </button>
      )}
      {level.saying && (
        <Speech who="zirak" big>
          <p className="saying">«{level.saying.text}»</p>
          <p className="saying-meaning">{level.saying.meaning}</p>
        </Speech>
      )}
      <h2 className="mini-head">واژه‌های این مرحله</h2>
      <div className="word-cards">
        {words.map((w) => (
          <button key={w} className={dari[w] ? "word-card gold" : mean[w] ? "word-card has" : "word-card"} onClick={() => setOpen(w)}>
            {w}
          </button>
        ))}
      </div>
      {open && <WordSheet word={open} mean={mean[open]} dari={dari[open]} dariFor={iran[open]} onClose={() => setOpen(null)} />}
      <div className="actions">
        {!last && <button className="primary big" onClick={onNext}>مرحلهٔ بعد</button>}
        {last && <p className="sub">همهٔ {fa(TOTAL)} مرحله را تمام کردی؛ زیرک‌خان به تو افتخار می‌کند!</p>}
        <div className="row">
          <button className="ghost" onClick={onShare}>📤 اشتراک</button>
          <button className="ghost" onClick={onJourney}>نقشهٔ سفر</button>
          <button className="ghost" onClick={onHome}>خانه</button>
        </div>
      </div>
    </div>
  );
}

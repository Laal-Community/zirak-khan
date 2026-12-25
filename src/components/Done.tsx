import type { Level, SaveState } from "../game/types";
import { LEVEL_COINS, fa, vajehyab } from "../game/engine";
import { LEVELS } from "../game/data";

interface Props {
  level: Level;
  save: SaveState;
  onNext: () => void;
  onHome: () => void;
}

/** After a level: every answer with a link to its meaning, Dari words first. */
export function Done({ level, save, onNext, onHome }: Props) {
  const words = [...level.words.map((p) => p.word)].sort((a, b) => Number(!!level.dari[b]) - Number(!!level.dari[a]));
  const bonus = save.progress[level.id]?.bonus ?? [];
  const last = level.id === LEVELS.length;
  return (
    <div className="screen done">
      <h1>آفرین زیرک!</h1>
      <p className="sub">+{fa(LEVEL_COINS)} سکه · {fa(bonus.length)} واژهٔ اضافه</p>
      <ul className="cards">
        {words.map((w) => {
          const d = level.dari[w];
          const dariFor = level.iran[w];
          return (
            <li key={w} className={d ? "card gold" : "card"}>
              <div className="word">
                {w}
                {d && <span className="badge">دری</span>}
              </div>
              {d && (
                <>
                  <div className="meaning">در فارسی ایران: {d.iran}</div>
                  {d.en && <div className="meaning en" dir="ltr">{d.en}</div>}
                </>
              )}
              {dariFor && <div className="meaning">به دری بیشتر: {dariFor}</div>}
              <a href={vajehyab(w)} target="_blank" rel="noopener noreferrer">معنی در واژه‌یاب</a>
            </li>
          );
        })}
      </ul>
      <div className="actions">
        {!last && <button className="primary" onClick={onNext}>مرحلهٔ بعد</button>}
        {last && <p className="sub">همهٔ مرحله‌ها را تمام کردی؛ فصل‌های تازه در راه است.</p>}
        <button className="ghost" onClick={onHome}>خانه</button>
      </div>
    </div>
  );
}

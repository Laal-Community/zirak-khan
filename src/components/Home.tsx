import type { SaveState } from "../game/types";
import { CHAPTERS, LEVELS } from "../game/data";
import { fa } from "../game/engine";

interface Props {
  save: SaveState;
  onPlay: (id: number) => void;
  onWords: () => void;
}

export function Home({ save, onPlay, onWords }: Props) {
  const next = Math.min(save.unlocked, LEVELS.length);
  return (
    <div className="screen home">
      <div className="coins top">{fa(save.coins)} 🪙</div>
      <div className="logo" aria-hidden="true">ز</div>
      <h1>زیرک‌خان</h1>
      <p className="sub">حرف‌ها را به هم وصل کن، جدول را پر کن، واژه‌های دری را بشناس.</p>
      <button className="primary big" onClick={() => onPlay(next)}>
        {save.done.length ? `ادامه · مرحلهٔ ${fa(next)}` : "شروع بازی"}
      </button>

      <section className="chapters">
        {CHAPTERS.map((c) => {
          const ls = LEVELS.filter((l) => l.chapter === c.id);
          const done = ls.filter((l) => save.done.includes(l.id)).length;
          const open = ls[0].id <= save.unlocked;
          return (
            <div key={c.id} className={open ? "chapter" : "chapter locked"}>
              <div className="chapter-head">
                <strong>{c.name}</strong>
                <span>{open ? `${fa(done)} از ${fa(ls.length)}` : "قفل"}</span>
              </div>
              <div className="dots">
                {ls.map((l, i) => (
                  <button
                    key={l.id}
                    disabled={l.id > save.unlocked}
                    className={save.done.includes(l.id) ? "dot done" : l.id === save.unlocked ? "dot now" : "dot"}
                    onClick={() => onPlay(l.id)}
                    aria-label={`مرحلهٔ ${fa(i + 1)}`}
                  >
                    {fa(i + 1)}
                  </button>
                ))}
              </div>
            </div>
          );
        })}
      </section>

      <button className="ghost" onClick={onWords}>واژه‌های من · {fa(save.words.length)}</button>
      <footer>Laal Community · نسخهٔ آزمایشی</footer>
    </div>
  );
}

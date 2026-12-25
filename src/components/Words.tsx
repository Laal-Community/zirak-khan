import type { SaveState } from "../game/types";
import { DARI_NOTES } from "../game/data";
import { fa, vajehyab } from "../game/engine";

/** Every answer the player has found; Dari words first, each linked to its meaning. */
export function Words({ save, onBack }: { save: SaveState; onBack: () => void }) {
  const dari = save.words.filter((w) => DARI_NOTES[w]);
  const rest = save.words.filter((w) => !DARI_NOTES[w]);
  return (
    <div className="screen words">
      <header className="bar">
        <button className="icon" onClick={onBack} aria-label="برگشت">‹</button>
        <div className="title">واژه‌های من</div>
        <div />
      </header>
      {!save.words.length && <p className="sub">هنوز واژه‌ای پیدا نکرده‌ای. یک مرحله بازی کن!</p>}
      {dari.length > 0 && <h2>واژه‌های دری · {fa(dari.length)}</h2>}
      <ul className="cards">
        {dari.map((w) => (
          <li key={w} className="card gold">
            <div className="word">{w}</div>
            <div className="meaning">در فارسی ایران: {DARI_NOTES[w].iran}</div>
            <a href={vajehyab(w)} target="_blank" rel="noopener noreferrer">معنی در واژه‌یاب</a>
          </li>
        ))}
      </ul>
      {rest.length > 0 && <h2>همهٔ واژه‌ها · {fa(rest.length)}</h2>}
      <div className="chips">
        {rest.map((w) => (
          <a key={w} className="chip" href={vajehyab(w)} target="_blank" rel="noopener noreferrer">{w}</a>
        ))}
      </div>
    </div>
  );
}

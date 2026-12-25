import type { SaveState } from "../game/types";
import { CAST } from "../game/cast";
import { fa } from "../game/engine";

/** Every saying Zirak Khan has shared on the road. */
export function Sayings({ save, onBack }: { save: SaveState; onBack: () => void }) {
  return (
    <div className="screen sayings">
      <header className="bar">
        <button className="icon" onClick={onBack} aria-label="برگشت">‹</button>
        <div className="title">گفته‌های زیرک‌خان · {fa(save.sayings.length)}</div>
        <div />
      </header>
      <img className="sayings-art" src={CAST.zirak.face} alt="" aria-hidden="true" />
      {!save.sayings.length && <p className="sub">هر ولایت تازه و هر چند مرحله، زیرک‌خان یک ضرب‌المثل می‌گوید. اینجا جمع می‌شوند.</p>}
      <ul className="cards">
        {[...save.sayings].reverse().map((s) => (
          <li key={s.id} className="card paper">
            <div className="saying">«{s.text}»</div>
            <div className="meaning">{s.meaning}</div>
          </li>
        ))}
      </ul>
    </div>
  );
}

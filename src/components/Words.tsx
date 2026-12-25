import type { SaveState } from "../game/types";
import { fa, vajehkadeh } from "../game/engine";

/** Every answer the player has found, newest first, each linked to Vajehkadeh. */
export function Words({ save, onBack }: { save: SaveState; onBack: () => void }) {
  const words = [...save.words].reverse();
  return (
    <div className="screen words">
      <header className="bar">
        <button className="icon" onClick={onBack} aria-label="برگشت">‹</button>
        <div className="title">واژه‌های من · {fa(words.length)}</div>
        <div />
      </header>
      {!words.length && <p className="sub">هنوز واژه‌ای پیدا نکرده‌ای. یک مرحله بازی کن!</p>}
      <div className="chips">
        {words.map((w) => (
          <a key={w} className="chip" href={vajehkadeh(w)} target="_blank" rel="noopener noreferrer">{w}</a>
        ))}
      </div>
    </div>
  );
}

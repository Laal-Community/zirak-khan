import { useState } from "react";
import type { SaveState } from "../game/types";
import { fa, vajehkadeh } from "../game/engine";

/** Every answer the player has found, newest first. A tap opens the word; Vajehkadeh opens only if they ask. */
export function Words({ save, onBack }: { save: SaveState; onBack: () => void }) {
  const words = [...save.words].reverse();
  const [sel, setSel] = useState<string | null>(null);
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
          <button key={w} className={sel === w ? "chip on" : "chip"} onClick={() => setSel(sel === w ? null : w)}>{w}</button>
        ))}
      </div>
      {sel && (
        <div className="sheet-backdrop" onClick={() => setSel(null)}>
          <div className="sheet word-sheet" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
            <div className="big-word">{sel}</div>
            <p className="sub">این واژه را در یکی از مرحله‌ها پیدا کردی. اگر معنی و نمونه‌اش را می‌خواهی، در واژَکده ببین.</p>
            <div className="row">
              <button className="ghost" onClick={() => setSel(null)}>بستن</button>
              <a className="primary link-btn" href={vajehkadeh(sel)} target="_blank" rel="noopener noreferrer">دیدن در واژَکده ↗</a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

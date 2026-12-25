import { useState } from "react";
import type { SaveState } from "../game/types";
import { fa } from "../game/engine";
import { WordSheet } from "./WordSheet";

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
      {sel && <WordSheet word={sel} onClose={() => setSel(null)} />}
    </div>
  );
}

import type { DariNote, Meaning } from "../game/types";
import { vajehkadeh } from "../game/engine";

/** One word, opened from a card: what it means when we know, and Vajehkadeh only if the player asks. */
export function WordSheet({ word, mean, dari, dariFor, onClose }: {
  word: string; mean?: Meaning; dari?: DariNote; dariFor?: string; onClose: () => void;
}) {
  const en = mean?.en || dari?.en;
  return (
    <div className="sheet-backdrop" onClick={onClose}>
      <div className="sheet word-sheet" role="dialog" aria-modal="true" aria-label={word} onClick={(e) => e.stopPropagation()}>
        <div className="big-word">{word}{dari && <span className="badge">دری</span>}</div>
        {dari && <p className="sheet-line">در فارسی ایران: <b>{dari.iran}</b></p>}
        {dariFor && <p className="sheet-line">به دری بیشتر می‌گوییم: <b>{dariFor}</b></p>}
        {mean?.fa && <p className="sheet-line">{mean.fa}</p>}
        {!mean?.fa && en && <p className="sheet-line en" dir="ltr">{en}</p>}
        {!mean?.fa && !en && !dari && !dariFor && <p className="sub">معنی و نمونهٔ این واژه را در واژَکده ببین.</p>}
        <div className="row">
          <button className="ghost" onClick={onClose}>بستن</button>
          <a className="primary link-btn" href={vajehkadeh(word)} target="_blank" rel="noopener noreferrer">دیدن در واژَکده ↗</a>
        </div>
      </div>
    </div>
  );
}

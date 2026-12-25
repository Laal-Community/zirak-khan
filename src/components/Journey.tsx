import { useState } from "react";
import type { SaveState } from "../game/types";
import { CHAPTERS } from "../game/data";
import { fa } from "../game/engine";

/** The road through the 34 provinces; a province opens to show its levels. */
export function Journey({ save, open, onPlay, onBack }: { save: SaveState; open?: string; onPlay: (id: number) => void; onBack: () => void }) {
  const [sel, setSel] = useState<string | undefined>(open);
  const done = new Set(save.done);
  return (
    <div className="screen journey">
      <header className="bar">
        <button className="icon" onClick={onBack} aria-label="برگشت">‹</button>
        <div className="title">نقشهٔ سفر</div>
        <div />
      </header>
      <ol className="road">
        {CHAPTERS.map((c, i) => {
          const unlocked = c.first <= save.unlocked;
          let n = 0;
          for (let id = c.first; id < c.first + c.count; id++) if (done.has(id)) n++;
          const isOpen = sel === c.id && unlocked;
          return (
            <li key={c.id} className={`stop ${unlocked ? "" : "locked"} ${n === c.count ? "finished" : ""}`}>
              <button className="stop-head" disabled={!unlocked} onClick={() => setSel(isOpen ? undefined : c.id)} aria-expanded={isOpen}>
                <span className="stop-no">{fa(i + 1)}</span>
                <span className="stop-name">
                  <strong>{c.name}</strong>
                  <small>{unlocked ? `${fa(n)} از ${fa(c.count)}` : "قفل"}</small>
                </span>
                <span className="stop-bar"><i style={{ width: `${(n / c.count) * 100}%` }} /></span>
              </button>
              {isOpen && (
                <div className="dots">
                  {Array.from({ length: c.count }, (_, k) => {
                    const id = c.first + k;
                    const passed = done.has(id);
                    return (
                      <button
                        key={id}
                        disabled={passed || id > save.unlocked}
                        className={passed ? "dot done" : id === save.unlocked ? "dot now" : "dot"}
                        onClick={() => onPlay(id)}
                        aria-label={passed ? `مرحلهٔ ${fa(k + 1)}، رد شده` : `مرحلهٔ ${fa(k + 1)}`}
                      >
                        {fa(k + 1)}
                      </button>
                    );
                  })}
                </div>
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}

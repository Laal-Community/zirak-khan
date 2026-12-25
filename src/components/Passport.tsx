import { useState } from "react";
import type { SaveState } from "../game/types";
import { CHAPTERS } from "../game/data";
import { fa } from "../game/engine";
import { placeOf } from "../game/places";
import { FACTS, finishedChapters } from "../game/passport";
import { afDate } from "../game/calendar";

/** A stamp for every province the player has finished; a tap opens its landmark and one thing worth knowing. */
export function Passport({ save, onBack }: { save: SaveState; onBack: () => void }) {
  const finished = new Set(finishedChapters(save));
  const [open, setOpen] = useState<string | null>(null);
  const ch = CHAPTERS.find((c) => c.id === open);
  return (
    <div className="screen passport">
      <header className="bar">
        <button className="icon" onClick={onBack} aria-label="برگشت">‹</button>
        <div className="title">پاسپورت سفر<small>{fa(finished.size)} از {fa(CHAPTERS.length)} مهر</small></div>
        <div />
      </header>
      <div className="stamps">
        {CHAPTERS.map((c, i) => {
          const has = finished.has(c.id);
          return (
            <button
              key={c.id}
              className={has ? "stamp on" : "stamp"}
              style={{ ["--tilt" as string]: `${((i * 37) % 13) - 6}deg` }}
              disabled={!has}
              onClick={() => setOpen(c.id)}
              aria-label={has ? `مهر ${c.name}` : `${c.name}، هنوز تمام نشده`}
            >
              <span className="stamp-ring" style={{ ["--img" as string]: `url(${placeOf(c.id).img})` }}>
                <span className="stamp-no">{fa(i + 1)}</span>
                <span className="stamp-name">{c.name}</span>
              </span>
            </button>
          );
        })}
      </div>
      {ch && (
        <div className="sheet-backdrop" onClick={() => setOpen(null)}>
          <div className="sheet place-sheet" role="dialog" aria-modal="true" aria-label={ch.name} onClick={(e) => e.stopPropagation()}>
            <img className="place-img" src={placeOf(ch.id).img} alt={placeOf(ch.id).name} />
            <div className="sheet-head">
              <h2>{ch.name}</h2>
              <span className="stamp mini on" aria-hidden="true"><span className="stamp-ring" style={{ ["--img" as string]: `url(${placeOf(ch.id).img})` }} /></span>
            </div>
            <p className="sheet-line"><b>📍 {placeOf(ch.id).name}</b></p>
            {FACTS[ch.id] && <p className="sheet-line">💡 {FACTS[ch.id]}</p>}
            {save.stamps[ch.id] && <p className="sub small">مهر خورده در {afDate(save.stamps[ch.id])}</p>}
            <button className="ghost" onClick={() => setOpen(null)}>بستن</button>
          </div>
        </div>
      )}
    </div>
  );
}

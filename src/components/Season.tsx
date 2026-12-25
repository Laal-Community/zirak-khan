import type { SaveState } from "../game/types";
import type { ActiveEvent } from "../game/events";
import { EVENT_COINS, eventLevelIds } from "../game/events";
import { fa } from "../game/engine";
import { Speech } from "./Speech";

/** A seasonal event: its greeting and its seven special levels. */
export function Season({ save, active, onPlay, onBack }: {
  save: SaveState; active: ActiveEvent; onPlay: (id: number) => void; onBack: () => void;
}) {
  const ids = eventLevelIds(active.key);
  const done = (id: number) => save.eventDone.includes(`${active.key}:${id}`);
  const next = ids.findIndex((id) => !done(id));
  const n = ids.filter(done).length;
  return (
    <div className="screen season" style={{ ["--event" as string]: active.event.color }}>
      <header className="bar">
        <button className="icon" onClick={onBack} aria-label="برگشت">‹</button>
        <div className="title">{active.event.emoji} {active.event.name}<small>{fa(n)} از {fa(ids.length)} مرحلهٔ ویژه</small></div>
        <div />
      </header>
      <Speech who="zirak">{active.event.greeting}</Speech>
      <div className="season-road">
        {ids.map((id, i) => (
          <button
            key={id}
            className={done(id) ? "season-step done" : i === next ? "season-step now" : "season-step"}
            disabled={done(id) || i > next || next < 0}
            onClick={() => onPlay(id)}
            aria-label={`مرحلهٔ ویژهٔ ${fa(i + 1)}${done(id) ? "، رد شده" : ""}`}
          >
            <span>{done(id) ? "✓" : fa(i + 1)}</span>
          </button>
        ))}
      </div>
      <p className="sub small">هر مرحلهٔ ویژه {fa(EVENT_COINS)} سکه؛ هر هفت را تمام کنی، نشان «جشن‌ساز» می‌گیری.</p>
      {next < 0 && <p className="daily-solved">🎉 همهٔ مرحله‌های {active.event.name} را تمام کردی!</p>}
    </div>
  );
}

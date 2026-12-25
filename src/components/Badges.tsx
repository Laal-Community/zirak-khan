import type { SaveState } from "../game/types";
import { BADGES } from "../game/badges";
import { fa } from "../game/engine";

/** Every badge with how far the player is from it. */
export function Badges({ save, onBack }: { save: SaveState; onBack: () => void }) {
  const got = BADGES.filter((b) => b.value(save) >= b.goal).length;
  return (
    <div className="screen badges">
      <header className="bar">
        <button className="icon" onClick={onBack} aria-label="برگشت">‹</button>
        <div className="title">نشان‌ها<small>{fa(got)} از {fa(BADGES.length)}</small></div>
        <div />
      </header>
      <ul className="badge-list">
        {BADGES.map((b) => {
          const v = Math.min(b.value(save), b.goal);
          const on = v >= b.goal;
          return (
            <li key={b.id} className={on ? "badge-row on" : "badge-row"}>
              <span className="badge-icon" aria-hidden="true">{b.icon}</span>
              <div className="badge-text">
                <strong>{b.name}</strong>
                <small>{b.what}</small>
                <span className="stop-bar"><i style={{ width: `${(v / b.goal) * 100}%` }} /></span>
              </div>
              <span className="badge-count">{on ? "✓" : `${fa(v)}/${fa(b.goal)}`}</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

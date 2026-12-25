import { Confetti } from "./Confetti";
import { CAST } from "../game/cast";
import { fa } from "../game/engine";

/** After the daily puzzle or a seasonal level: what it paid, and a share button. */
export function Result({ seed, title, line, coins, note, onShare, primary, secondary }: {
  seed: number; title: string; line: string; coins: number; note?: string;
  onShare: () => void;
  primary: { label: string; go: () => void };
  secondary?: { label: string; go: () => void };
}) {
  return (
    <div className="screen done">
      <Confetti seed={seed} />
      <div className="celebrate">
        <div className="rays" aria-hidden="true" />
        <img className="done-art" src={CAST.omid.full} alt="" aria-hidden="true" />
      </div>
      <h1 className="cheer-title">{title}</h1>
      <p className="cheer-line">{line}</p>
      <div className="rewards">
        <span className="reward"><span className="coin" /> +{fa(coins)}</span>
        {note && <span className="reward">{note}</span>}
      </div>
      <div className="actions">
        <button className="primary big" onClick={onShare}>📤 اشتراک در واتس‌اپ و فیس‌بوک</button>
        <div className="row">
          <button className="ghost" onClick={primary.go}>{primary.label}</button>
          {secondary && <button className="ghost" onClick={secondary.go}>{secondary.label}</button>}
        </div>
      </div>
    </div>
  );
}

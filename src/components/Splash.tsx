import { useEffect } from "react";
import { CAST } from "../game/cast";
import { HOME_PLACE } from "../game/places";
import { LAAL_URL, LAAL_LOGO } from "../game/laal";

/** The opening screen: the three travellers rise over the valley, then the game opens. A tap skips it. */
export function Splash({ onDone }: { onDone: () => void }) {
  useEffect(() => {
    const t = window.setTimeout(onDone, 2800);
    return () => window.clearTimeout(t);
  }, [onDone]);
  return (
    <div className="splash" style={{ ["--backdrop" as string]: `url(${HOME_PLACE.img})` }} onClick={onDone} role="button" aria-label="ورود به بازی">
      <div className="splash-glow" aria-hidden="true" />
      <div className="splash-cast" aria-hidden="true">
        <img className="s-side s-left" src={CAST.omid.full} alt="" />
        <img className="s-main" src={CAST.zirak.full} alt="" />
        <img className="s-side s-right" src={CAST.pari.full} alt="" />
      </div>
      <h1 className="splash-title">زیرک‌خان</h1>
      <p className="splash-sub">سفر واژه‌ها در ولایت‌های افغانستان</p>
      <a className="splash-laal" href={LAAL_URL} target="_blank" rel="noopener noreferrer" onClick={(e) => e.stopPropagation()}>
        <img src={LAAL_LOGO} alt="" width={26} height={54} />
        <span>ساخت <strong>لعل کامیونیتی</strong></span>
      </a>
    </div>
  );
}

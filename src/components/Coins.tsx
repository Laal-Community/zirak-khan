import { forwardRef, useEffect, useRef, useState } from "react";
import { fa } from "../game/engine";

/** The coin counter: rolls to its new value and shows what was gained or spent. A tap tells about the shop. */
export const Coins = forwardRef<HTMLButtonElement, { value: number; onTap: () => void }>(function Coins({ value, onTap }, ref) {
  const [shown, setShown] = useState(value);
  const [delta, setDelta] = useState<{ n: number; id: number } | null>(null);
  const prev = useRef(value);
  useEffect(() => {
    const from = prev.current;
    prev.current = value;
    if (from === value) return;
    setDelta({ n: value - from, id: Date.now() });
    const start = performance.now();
    const dur = 700;
    let raf = 0;
    const step = (t: number) => {
      const k = Math.min(1, (t - start) / dur);
      const e = 1 - (1 - k) ** 3;
      setShown(Math.round(from + (value - from) * e));
      if (k < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    const clear = window.setTimeout(() => setDelta(null), 1300);
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(clear);
      setShown(value);
    };
  }, [value]);
  return (
    <button ref={ref} className={delta ? (delta.n < 0 ? "coins spend" : "coins earn") : "coins"} onClick={onTap} aria-label={`${fa(value)} سکه`}>
      {fa(shown)} <span className="coin" />
      {delta && (
        <span key={delta.id} className={delta.n < 0 ? "coin-delta minus" : "coin-delta plus"} dir="ltr" aria-hidden="true">
          {delta.n > 0 ? "+" : "−"}{fa(Math.abs(delta.n))}
        </span>
      )}
    </button>
  );
});

/** A coin that flies from one element to another (paying for a hint). */
export function flyCoin(from: Element | null, to: Element | null) {
  if (!from || !to || typeof document === "undefined") return;
  const a = from.getBoundingClientRect();
  const b = to.getBoundingClientRect();
  const el = document.createElement("span");
  el.className = "coin flying-coin";
  document.body.appendChild(el);
  const x0 = a.left + a.width / 2 - 11, y0 = a.top + a.height / 2 - 11;
  const x1 = b.left + b.width / 2 - 11, y1 = b.top + b.height / 2 - 11;
  const mx = (x0 + x1) / 2, my = Math.min(y0, y1) - 60;
  const anim = el.animate(
    [
      { transform: `translate(${x0}px, ${y0}px) scale(1)`, opacity: 1 },
      { transform: `translate(${mx}px, ${my}px) scale(1.5) rotate(180deg)`, opacity: 1, offset: 0.5 },
      { transform: `translate(${x1}px, ${y1}px) scale(0.6) rotate(360deg)`, opacity: 0.2 },
    ],
    { duration: 650, easing: "cubic-bezier(0.4, 0, 0.2, 1)" },
  );
  anim.onfinish = () => el.remove();
}

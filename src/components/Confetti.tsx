import { useMemo } from "react";

const COLORS = ["#d9a23a", "#a3322a", "#1f4e8c", "#4f7a3a", "#f6d27c", "#c8102e", "#ffffff"];

/** A burst of paper confetti and a few floating stars; pure CSS, gone after a few seconds. */
export function Confetti({ seed }: { seed: number }) {
  const bits = useMemo(() => {
    let x = seed * 9301 + 49297;
    const r = () => ((x = (x * 9301 + 49297) % 233280) / 233280);
    return Array.from({ length: 70 }, (_, i) => ({
      left: r() * 100,
      delay: r() * 0.6,
      dur: 2.2 + r() * 1.6,
      size: 6 + r() * 8,
      drift: (r() - 0.5) * 160,
      spin: (r() - 0.5) * 1080,
      color: COLORS[i % COLORS.length],
      round: r() > 0.7,
    }));
  }, [seed]);
  return (
    <div className="confetti" aria-hidden="true">
      {bits.map((b, i) => (
        <i
          key={i}
          style={{
            left: `${b.left}%`, width: b.size, height: b.round ? b.size : b.size * 0.45, background: b.color,
            borderRadius: b.round ? "50%" : 2, animationDelay: `${b.delay}s`, animationDuration: `${b.dur}s`,
            ["--drift" as string]: `${b.drift}px`, ["--spin" as string]: `${b.spin}deg`,
          }}
        />
      ))}
    </div>
  );
}

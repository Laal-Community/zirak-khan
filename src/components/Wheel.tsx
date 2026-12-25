import { useRef, useState } from "react";
import { buzz, sfx } from "../game/audio";

const SIZE = 300;
const R = 102;
const HIT = 34;

interface Props {
  letters: string[];
  onWord: (word: string) => void;
  onTrace: (word: string) => void;
}

/** Letters on a circle; drag across them to spell a word, lift to submit. */
export function Wheel({ letters, onWord, onTrace }: Props) {
  const svg = useRef<SVGSVGElement>(null);
  const [path, setPath] = useState<number[]>([]);
  const [tip, setTip] = useState<{ x: number; y: number } | null>(null);

  const pos = letters.map((_, i) => {
    const a = -Math.PI / 2 + (i * 2 * Math.PI) / letters.length;
    return { x: SIZE / 2 + R * Math.cos(a), y: SIZE / 2 + R * Math.sin(a) };
  });

  const local = (e: React.PointerEvent) => {
    const r = svg.current!.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * SIZE, y: ((e.clientY - r.top) / r.height) * SIZE };
  };
  const hit = (p: { x: number; y: number }) => pos.findIndex((q) => Math.hypot(q.x - p.x, q.y - p.y) < HIT);
  const word = (ix: number[]) => ix.map((i) => letters[i]).join("");

  const down = (e: React.PointerEvent) => {
    const p = local(e);
    const i = hit(p);
    if (i < 0) return;
    svg.current!.setPointerCapture(e.pointerId);
    setPath([i]);
    setTip(p);
    onTrace(word([i]));
    sfx("letter", 0);
    buzz();
  };
  const move = (e: React.PointerEvent) => {
    if (!path.length) return;
    const p = local(e);
    setTip(p);
    const i = hit(p);
    if (i < 0) return;
    let next = path;
    if (path.length > 1 && path[path.length - 2] === i) next = path.slice(0, -1);
    else if (!path.includes(i)) next = [...path, i];
    if (next !== path) {
      setPath(next);
      onTrace(word(next));
      if (next.length > path.length) sfx("letter", next.length - 1);
      buzz();
    }
  };
  const up = () => {
    if (path.length) onWord(word(path));
    setPath([]);
    setTip(null);
    onTrace("");
  };

  const line = path.map((i) => `${pos[i].x},${pos[i].y}`).join(" ") + (tip ? ` ${tip.x},${tip.y}` : "");

  return (
    <svg
      ref={svg}
      className="wheel"
      viewBox={`0 0 ${SIZE} ${SIZE}`}
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={up}
      role="group"
      aria-label="حرف‌ها"
    >
      <defs>
        <radialGradient id="wood" cx="50%" cy="40%" r="65%">
          <stop offset="0%" stopColor="#9a6338" />
          <stop offset="70%" stopColor="#7a4a2a" />
          <stop offset="100%" stopColor="#5a3219" />
        </radialGradient>
      </defs>
      <circle cx={SIZE / 2} cy={SIZE / 2} r={R + 44} className="wheel-bg" />
      {path.length > 0 && <polyline points={line} className="wheel-line" />}
      {letters.map((l, i) => (
        <g key={i} className={path.includes(i) ? "wheel-letter on" : "wheel-letter"}>
          <circle cx={pos[i].x} cy={pos[i].y} r={31} />
          <text x={pos[i].x} y={pos[i].y} dominantBaseline="central" textAnchor="middle">
            {l}
          </text>
        </g>
      ))}
    </svg>
  );
}

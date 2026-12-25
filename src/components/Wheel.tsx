import { useMemo, useRef, useState } from "react";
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

  // Each tile keeps its identity, so when the letters are shuffled the tiles glide round the wheel to their
  // new places (and the whole ring takes one turn) instead of the letters just changing in place.
  const tiles = useRef<{ letters: string[]; slotOf: number[]; turns: number } | null>(null);
  const layout = useMemo(() => {
    const t = tiles.current;
    const same = t && t.letters.length === letters.length && [...t.letters].sort().join() === [...letters].sort().join();
    if (!same) {
      tiles.current = { letters: [...letters], slotOf: letters.map((_, i) => i), turns: 0 };
    } else if (t.slotOf.some((slot, tile) => letters[slot] !== t.letters[tile])) {
      const used = new Set<number>();
      const slotOf = t.letters.map(() => -1);
      letters.forEach((l, slot) => {
        const tile = t.letters.findIndex((x, k) => x === l && !used.has(k));
        used.add(tile);
        slotOf[tile] = slot;
      });
      tiles.current = { letters: t.letters, slotOf, turns: t.turns + 1 };
    }
    return tiles.current!;
  }, [letters]);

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
      {layout.letters.map((l, tile) => {
        const slot = layout.slotOf[tile];
        const deg = (slot * 360) / letters.length + layout.turns * 360;
        return (
          <g key={tile} className="wheel-spin" style={{ transform: `rotate(${deg}deg)` }}>
            <g className={path.includes(slot) ? "wheel-letter on" : "wheel-letter"} style={{ transform: `rotate(${-deg}deg)`, transformOrigin: `${SIZE / 2}px ${SIZE / 2 - R}px` }}>
              <circle cx={SIZE / 2} cy={SIZE / 2 - R} r={31} />
              <text x={SIZE / 2} y={SIZE / 2 - R} dominantBaseline="central" textAnchor="middle">
                {l}
              </text>
            </g>
          </g>
        );
      })}
    </svg>
  );
}

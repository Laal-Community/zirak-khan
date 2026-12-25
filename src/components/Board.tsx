import type { Level } from "../game/types";
import { grid } from "../game/engine";

interface Props {
  level: Level;
  shown: Set<string>;
  golden: Set<string>;
  flash: Set<string>;
  /** The cell a hint just opened. */
  reveal?: string | null;
}

/** The crossword. Columns are mirrored so horizontal words read right to left. */
export function Board({ level, shown, golden, flash, reveal }: Props) {
  const g = grid(level);
  const size = `min(${Math.floor(92 / g.cols)}vw - 6px, ${Math.floor(34 / g.rows)}vh, 54px)`;
  return (
    <div
      className="board"
      style={{ gridTemplateColumns: `repeat(${g.cols}, calc(${size}))`, gridTemplateRows: `repeat(${g.rows}, calc(${size}))` }}
      dir="ltr"
    >
      {g.cells.map((c) => {
        const cls = ["cell", shown.has(c.key) && "open", golden.has(c.key) && "gold", flash.has(c.key) && "flash", reveal === c.key && "reveal"]
          .filter(Boolean)
          .join(" ");
        return (
          <div key={c.key} data-cell={c.key} className={cls} style={{ gridRow: c.row + 1, gridColumn: g.cols - c.col }}>
            {shown.has(c.key) ? c.letter : ""}
          </div>
        );
      })}
    </div>
  );
}

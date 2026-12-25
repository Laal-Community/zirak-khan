import { useEffect, useMemo, useRef, useState } from "react";
import type { Level, LevelProgress, SaveState } from "../game/types";
import {
  BONUS_COINS, HINT_COST, LEVEL_COINS, cellsOf, completeByCells, fa, hintCell, isComplete, judge, shown, shuffle,
} from "../game/engine";
import { chapterOf, indexInChapter } from "../game/data";
import { emptyProgress } from "../game/store";
import { Board } from "./Board";
import { Wheel } from "./Wheel";

interface Props {
  level: Level;
  save: SaveState;
  update: (f: (s: SaveState) => SaveState) => void;
  onBack: () => void;
  onDone: () => void;
}

type Toast = { text: string; kind: "good" | "gold" | "info" | "bad" };

export function Play({ level, save, update, onBack, onDone }: Props) {
  const prog: LevelProgress = save.progress[level.id] ?? emptyProgress();
  const [letters, setLetters] = useState(level.letters);
  const [trace, setTrace] = useState("");
  const [toast, setToast] = useState<Toast | null>(null);
  const [flash, setFlash] = useState<Set<string>>(new Set());
  const [shake, setShake] = useState(false);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => setLetters(level.letters), [level.id, level.letters]);

  const say = (t: Toast) => {
    setToast(t);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setToast(null), 2200);
  };

  const golden = useMemo(() => {
    const s = new Set<string>();
    for (const p of level.words) if (level.dari[p.word]) cellsOf(p).forEach((k) => s.add(k));
    return s;
  }, [level]);

  const setProg = (f: (p: LevelProgress) => LevelProgress, coins = 0, words: string[] = []) =>
    update((s) => {
      const p = f(s.progress[level.id] ?? emptyProgress());
      const done = isComplete(level, p) && !s.done.includes(level.id);
      return {
        ...s,
        coins: s.coins + coins + (done ? LEVEL_COINS : 0),
        progress: { ...s.progress, [level.id]: p },
        done: done ? [...s.done, level.id] : s.done,
        unlocked: done ? Math.max(s.unlocked, level.id + 1) : s.unlocked,
        words: [...s.words, ...words.filter((w) => !s.words.includes(w))],
      };
    });

  const finishAfter = (p: LevelProgress) => {
    if (isComplete(level, p)) window.setTimeout(onDone, 900);
  };

  const onWord = (w: string) => {
    if (w.length < 2) return;
    const v = judge(level, prog, w);
    const dariFor = level.iran[w];
    if (v === "answer") {
      const p0 = { ...prog, found: [...prog.found, w] };
      const extra = completeByCells(level, p0);
      const p = { ...p0, found: [...p0.found, ...extra] };
      const cells = new Set(level.words.filter((x) => x.word === w).flatMap(cellsOf));
      setFlash(cells);
      window.setTimeout(() => setFlash(new Set()), 700);
      setProg(() => p, 0, [w, ...extra]);
      if (level.dari[w]) say({ text: `واژهٔ طلایی دری: ${w}`, kind: "gold" });
      else if (dariFor) say({ text: `آفرین! به دری بیشتر «${dariFor}» می‌گویند`, kind: "info" });
      navigator.vibrate?.(20);
      finishAfter(p);
    } else if (v === "bonus") {
      setProg((p) => ({ ...p, bonus: [...p.bonus, w] }), BONUS_COINS);
      say({ text: dariFor ? `واژهٔ اضافه! به دری: «${dariFor}»` : `واژهٔ اضافه: ${w}  +${fa(BONUS_COINS)} سکه`, kind: "good" });
    } else if (v === "again" || v === "bonus-again") {
      say({ text: "این واژه را پیدا کرده‌ای", kind: "info" });
    } else {
      setShake(true);
      window.setTimeout(() => setShake(false), 400);
    }
  };

  const hint = () => {
    if (save.coins < HINT_COST) return say({ text: `برای راهنما ${fa(HINT_COST)} سکه لازم است`, kind: "bad" });
    const k = hintCell(level, prog);
    if (!k) return;
    const p0 = { ...prog, revealed: [...prog.revealed, k] };
    const extra = completeByCells(level, p0);
    const p = { ...p0, found: [...p0.found, ...extra] };
    setProg(() => p, -HINT_COST, extra);
    finishAfter(p);
  };

  const ch = chapterOf(level.id);
  return (
    <div className="screen play">
      <header className="bar">
        <button className="icon" onClick={onBack} aria-label="برگشت">‹</button>
        <div className="title">
          {ch?.name} · مرحلهٔ {fa(indexInChapter(level.id))}
        </div>
        <div className="coins">{fa(save.coins)} 🪙</div>
      </header>

      <Board level={level} shown={shown(level, prog)} golden={golden} flash={flash} />

      <div className={`trace ${shake ? "shake" : ""}`}>{trace || (toast ? "" : "\u00a0")}</div>
      <div className={`toast ${toast ? `show ${toast.kind}` : ""}`}>{toast?.text ?? "\u00a0"}</div>

      <div className="wheel-row">
        <button className="round" onClick={() => setLetters((l) => shuffle(l))} aria-label="بُر زدن حرف‌ها">⟳</button>
        <Wheel letters={letters} onWord={onWord} onTrace={setTrace} />
        <button className="round hint" onClick={hint} aria-label={`راهنما، ${fa(HINT_COST)} سکه`}>
          💡<small>{fa(HINT_COST)}</small>
        </button>
      </div>
      <div className="bonus-count">واژه‌های اضافه: {fa(prog.bonus.length)} از {fa(level.bonus.length)}</div>
    </div>
  );
}

import { useEffect, useMemo, useRef, useState } from "react";
import type { Chapter, Level, LevelProgress, SaveState } from "../game/types";
import {
  BONUS_COINS, HINT_COST, cellsOf, completeByCells, fa, hintCell, isComplete, judge, shown, shuffle,
} from "../game/engine";
import { indexInChapter } from "../game/data";
import { type Who } from "../game/cast";
import { placeOf } from "../game/places";
import { Coins, flyCoin } from "./Coins";
import { emptyProgress } from "../game/store";
import { Board } from "./Board";
import { Wheel } from "./Wheel";
import { Speech } from "./Speech";
import { buzz, sfx } from "../game/audio";
import { mainTrack, type Track } from "../game/tracks";

interface Props {
  level: Level;
  chapter: Chapter;
  save: SaveState;
  update: (f: (s: SaveState) => SaveState) => void;
  onBack: () => void;
  onDone: () => void;
  onSettings: () => void;
  onCoins: () => void;
  /** Where progress is kept; the road by default. */
  track?: Track;
  /** The header's lines, when the level is played outside the road (daily puzzle, events). */
  heading?: { title: string; sub: string };
}

type Toast = { text: string; kind: "good" | "gold" | "info" | "bad"; who?: Who };

export function Play({ level, chapter, save, update, onBack, onDone, onSettings, onCoins, track: given, heading }: Props) {
  const track = useMemo(() => given ?? mainTrack(level), [given, level]);
  const coinsRef = useRef<HTMLButtonElement>(null);
  const [reveal, setReveal] = useState<string | null>(null);
  const prog: LevelProgress = track.get(save) ?? emptyProgress();
  const [letters, setLetters] = useState(level.letters);
  const dari = level.dari ?? {};
  const iran = level.iran ?? {};
  const [trace, setTrace] = useState("");
  const [toast, setToast] = useState<Toast | null>(null);
  const [flash, setFlash] = useState<Set<string>>(new Set());
  const [shake, setShake] = useState(false);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => setLetters(level.letters), [level.id, level.letters]);

  const say = (t: Toast) => {
    setToast(t);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setToast(null), t.who ? 3200 : 2200);
  };

  const golden = useMemo(() => {
    const s = new Set<string>();
    for (const p of level.words) if (dari[p.word]) cellsOf(p).forEach((k) => s.add(k));
    return s;
  }, [level]);

  const setProg = (f: (p: LevelProgress) => LevelProgress, coins = 0, words: string[] = []) =>
    update((s) => {
      const p = f(track.get(s) ?? emptyProgress());
      const finished = isComplete(level, p) && !track.isDone(s);
      const golden = words.filter((w) => dari[w] && !s.golden.includes(w));
      return track.put(
        {
          ...s,
          coins: s.coins + coins,
          words: [...s.words, ...words.filter((w) => !s.words.includes(w))],
          golden: golden.length ? [...s.golden, ...golden] : s.golden,
        },
        p,
        finished,
      );
    });

  const finishAfter = (p: LevelProgress) => {
    if (isComplete(level, p)) {
      window.setTimeout(() => sfx("win"), 350);
      window.setTimeout(onDone, 900);
    }
  };

  const onWord = (w: string) => {
    if (w.length < 2) return;
    const v = judge(level, prog, w);
    const dariFor = iran[w];
    if (v === "answer") {
      const p0 = { ...prog, found: [...prog.found, w] };
      const extra = completeByCells(level, p0);
      const p = { ...p0, found: [...p0.found, ...extra] };
      const cells = new Set(level.words.filter((x) => x.word === w).flatMap(cellsOf));
      setFlash(cells);
      window.setTimeout(() => setFlash(new Set()), 700);
      setProg(() => p, 0, [w, ...extra]);
      if (dari[w]) say({ text: `«${w}» یک واژهٔ طلایی دری است! در ایران «${dari[w].iran}» می‌گویند.`, kind: "gold", who: "pari" });
      else if (dariFor) say({ text: `درست است! ولی ما به دری بیشتر «${dariFor}» می‌گوییم.`, kind: "info", who: "zirak" });
      sfx(dari[w] ? "golden" : "word");
      buzz("medium");
      finishAfter(p);
    } else if (v === "bonus") {
      setProg((p) => ({ ...p, bonus: [...p.bonus, w] }), BONUS_COINS);
      sfx("bonus");
      say(dariFor
        ? { text: `واژهٔ اضافه! به دری می‌گوییم «${dariFor}».`, kind: "info", who: "zirak" }
        : { text: `واژهٔ اضافه: ${w}  +${fa(BONUS_COINS)} سکه`, kind: "good", who: prog.bonus.length % 3 === 0 ? "omid" : undefined });
    } else if (v === "again" || v === "bonus-again") {
      say({ text: "این واژه را پیدا کرده‌ای", kind: "info" });
      sfx("tap");
    } else {
      setShake(true);
      sfx("wrong");
      buzz("heavy");
      window.setTimeout(() => setShake(false), 400);
    }
  };

  const hint = () => {
    if (save.coins < HINT_COST) return say({ text: `برای راهنما ${fa(HINT_COST)} سکه لازم است`, kind: "bad" });
    const k = hintCell(level, prog);
    if (!k) return;
    sfx("hint");
    flyCoin(coinsRef.current, document.querySelector(`[data-cell="${k}"]`));
    setReveal(k);
    window.setTimeout(() => setReveal(null), 900);
    const p0 = { ...prog, revealed: [...prog.revealed, k] };
    const extra = completeByCells(level, p0);
    const p = { ...p0, found: [...p0.found, ...extra] };
    setProg(() => p, -HINT_COST, extra);
    finishAfter(p);
  };

  return (
    <div className="screen play" style={{ ["--backdrop" as string]: `url(${placeOf(chapter.id).img})` }}>
      <header className="bar">
        <button className="icon" onClick={onBack} aria-label="برگشت">‹</button>
        <div className="title">
          <strong>{heading?.title ?? level.place}</strong>
          <small>{heading?.sub ?? `${chapter.name} · مرحلهٔ ${fa(indexInChapter(level.id))}`}</small>
        </div>
        <div className="bar-end">
          <Coins ref={coinsRef} value={save.coins} onTap={onCoins} />
          <button className="icon small" onClick={onSettings} aria-label="تنظیمات صدا و لرزش">⚙️</button>
        </div>
      </header>

      <Board level={level} shown={shown(level, prog)} golden={golden} flash={flash} reveal={reveal} />

      <div className={`trace ${trace ? "on" : ""} ${shake ? "shake" : ""}`}>{trace || (toast ? "" : "\u00a0")}</div>
      {toast?.who ? (
        <div className="toast-speech"><Speech who={toast.who}>{toast.text}</Speech></div>
      ) : (
        <div className={`toast ${toast ? `show ${toast.kind}` : ""}`}>{toast?.text ?? "\u00a0"}</div>
      )}

      <div className="wheel-row">
        <button className="round" onClick={() => setLetters((l) => shuffle(l))} aria-label="بُر زدن حرف‌ها">⟳</button>
        <Wheel letters={letters} onWord={onWord} onTrace={setTrace} />
        <button className="round hint" onClick={hint} aria-label={`راهنما، ${fa(HINT_COST)} سکه`}>
          <span aria-hidden="true">💡</span><small>{fa(HINT_COST)}</small>
        </button>
      </div>
      <div className="bonus-count">واژه‌های اضافه: {fa(prog.bonus.length)} از {fa(level.bonus.length)}</div>
    </div>
  );
}

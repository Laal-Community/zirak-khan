import { useEffect, useState } from "react";
import type { Level } from "./game/types";
import { TOTAL, cachedLevel, chapterFor, loadLevel } from "./game/data";
import { useSave } from "./game/store";
import { Home } from "./components/Home";
import { Journey } from "./components/Journey";
import { Play } from "./components/Play";
import { Done } from "./components/Done";
import { Words } from "./components/Words";
import { Sayings } from "./components/Sayings";
import { About } from "./components/About";
import { Welcome } from "./components/Welcome";

export type View =
  | { name: "home" }
  | { name: "journey"; chapter?: string }
  | { name: "play"; id: number }
  | { name: "done"; id: number }
  | { name: "words" }
  | { name: "sayings" }
  | { name: "about" };

/** Loads a level's chapter file, then draws the screen that needs it. */
function WithLevel({ id, children }: { id: number; children: (l: Level) => React.ReactNode }) {
  const [level, setLevel] = useState<Level | undefined>(() => cachedLevel(id));
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let live = true;
    if (level?.id === id) return;
    loadLevel(id).then((l) => live && (l ? setLevel(l) : setFailed(true)), () => live && setFailed(true));
    return () => {
      live = false;
    };
  }, [id, level]);
  if (failed) return <div className="screen center"><p className="sub">این مرحله باز نشد.</p></div>;
  if (!level || level.id !== id) return <div className="screen center"><div className="spinner" aria-label="در حال باز کردن" /></div>;
  return <>{children(level)}</>;
}

export function App() {
  const [save, update] = useSave();
  const [view, setView] = useState<View>({ name: "home" });
  const go = (v: View) => {
    setView(v);
    window.scrollTo(0, 0);
  };
  const home = () => go({ name: "home" });

  const play = (id: number) => go({ name: "play", id: Math.min(Math.max(1, id), TOTAL) });

  if (view.name === "play" || view.name === "done") {
    const ch = chapterFor(view.id);
    if (!ch) return <Home save={save} go={go} />;
    if (view.name === "done")
      return (
        <WithLevel id={view.id}>
          {(l) => <Done level={l} save={save} update={update} onHome={home} onNext={() => play(l.id + 1)} onJourney={() => go({ name: "journey", chapter: ch.id })} />}
        </WithLevel>
      );
    if (!save.welcomed.includes(ch.id))
      return (
        <Welcome
          chapter={ch}
          onGo={() => update((s) => ({ ...s, welcomed: [...s.welcomed, ch.id], sayings: s.sayings.some((x) => x.id === ch.saying.id) ? s.sayings : [...s.sayings, ch.saying] }))}
          onBack={home}
        />
      );
    return (
      <WithLevel id={view.id}>
        {(l) => <Play key={l.id} level={l} chapter={ch} save={save} update={update} onBack={() => go({ name: "journey", chapter: ch.id })} onDone={() => go({ name: "done", id: l.id })} />}
      </WithLevel>
    );
  }
  if (view.name === "journey") return <Journey save={save} open={view.chapter} onPlay={play} onBack={home} />;
  if (view.name === "words") return <Words save={save} onBack={home} />;
  if (view.name === "sayings") return <Sayings save={save} onBack={home} />;
  if (view.name === "about") return <About onBack={home} />;
  return <Home save={save} go={go} />;
}

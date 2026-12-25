import { useCallback, useEffect, useState } from "react";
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
import { Settings } from "./components/Settings";
import { setAudioSettings, sfx, unlockAudio } from "./game/audio";
import { InstallPrompt } from "./components/InstallPrompt";
import { Splash } from "./components/Splash";
import { Toast } from "./components/Toast";
import { useCloud } from "./game/useCloud";
import { AccountSheet } from "./components/Account";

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
  const [settings, setSettings] = useState(false);
  const [account, setAccount] = useState(false);
  const sync = useCloud(save, update);
  const [splash, setSplash] = useState(true);
  const endSplash = useCallback(() => setSplash(false), []);
  useEffect(() => setAudioSettings(save.audio), [save.audio]);
  useEffect(() => {
    // Browsers allow sound only after the first tap.
    const first = () => unlockAudio();
    window.addEventListener("pointerdown", first, { once: true });
    // Every button answers with a soft tap (the wheel and the level's own sounds play their own).
    const tap = (e: PointerEvent) => {
      const b = (e.target as Element | null)?.closest?.("button, a.link-btn, .chip");
      if (b && !(b as HTMLButtonElement).disabled) sfx("tap");
    };
    window.addEventListener("pointerdown", tap);
    return () => {
      window.removeEventListener("pointerdown", first);
      window.removeEventListener("pointerdown", tap);
    };
  }, []);
  const openSettings = () => setSettings(true);
  const [note, setNote] = useState<string | null>(null);
  const endNote = useCallback(() => setNote(null), []);
  const onCoins = () => setNote("🛒 خرید سکه و جایزه‌های بیشتر به‌زودی!");
  const go = (v: View) => {
    setView(v);
    window.scrollTo(0, 0);
  };
  const home = () => go({ name: "home" });

  const overlay = settings ? (
    <Settings save={save} update={update} sync={sync} onAccount={() => { setSettings(false); setAccount(true); }} onClose={() => setSettings(false)} />
  ) : account ? (
    <AccountSheet sync={sync} onClose={() => setAccount(false)} />
  ) : null;
  // A new key per screen replays the entrance animation each time the player moves.
  const screenKey = view.name + ("id" in view ? `-${view.id}` : "") + ("chapter" in view && view.chapter ? `-${view.chapter}` : "");
  const wrap = (el: React.ReactNode) => (
    <>
      <div key={screenKey} className={`page page-${view.name}`}>{el}</div>
      {overlay}
      {note && <Toast text={note} onDone={endNote} />}
      <InstallPrompt />
    </>
  );

  if (splash) return <Splash onDone={endSplash} />;

  const play = (id: number) => go({ name: "play", id: Math.min(Math.max(1, id), TOTAL) });

  if (view.name === "play" || view.name === "done") {
    const ch = chapterFor(view.id);
    if (!ch) return wrap(<Home save={save} go={go} onSettings={openSettings} onCoins={onCoins} sync={sync} onAccount={() => setAccount(true)} />);
    if (view.name === "done")
      return wrap(
        <WithLevel id={view.id}>
          {(l) => <Done level={l} save={save} update={update} onHome={home} onNext={() => play(l.id + 1)} onJourney={() => go({ name: "journey", chapter: ch.id })} />}
        </WithLevel>
      );
    if (!save.welcomed.includes(ch.id))
      return wrap(
        <Welcome
          chapter={ch}
          onGo={() => update((s) => ({ ...s, welcomed: [...s.welcomed, ch.id], sayings: s.sayings.some((x) => x.id === ch.saying.id) ? s.sayings : [...s.sayings, ch.saying] }))}
          onBack={home}
        />
      );
    return wrap(
      <WithLevel id={view.id}>
        {(l) => <Play key={l.id} level={l} chapter={ch} save={save} update={update} onBack={() => go({ name: "journey", chapter: ch.id })} onDone={() => go({ name: "done", id: l.id })} onSettings={openSettings} onCoins={onCoins} />}
      </WithLevel>
    );
  }
  if (view.name === "journey") return wrap(<Journey save={save} open={view.chapter} onPlay={play} onBack={home} />);
  if (view.name === "words") return wrap(<Words save={save} onBack={home} />);
  if (view.name === "sayings") return wrap(<Sayings save={save} onBack={home} />);
  if (view.name === "about") return wrap(<About onBack={home} />);
  return wrap(<Home save={save} go={go} onSettings={openSettings} onCoins={onCoins} sync={sync} onAccount={() => setAccount(true)} />);
}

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
import { Daily } from "./components/Daily";
import { Result } from "./components/Result";
import { Passport } from "./components/Passport";
import { Badges } from "./components/Badges";
import { Season } from "./components/Season";
import { afDate, dayKey, streak } from "./game/calendar";
import { dailyLevelId } from "./game/daily";
import { EVENT_COINS, activeEvent, eventLevelIds } from "./game/events";
import { dailyCoins, dailyTrack, eventTrack } from "./game/tracks";
import { earned } from "./game/badges";
import { shareCard, shareNote, squares } from "./game/share";
import { placeOf } from "./game/places";
import { emptyProgress } from "./game/store";
import { fa } from "./game/engine";
import type { LevelProgress } from "./game/types";

export type View =
  | { name: "home" }
  | { name: "journey"; chapter?: string }
  | { name: "play"; id: number }
  | { name: "done"; id: number }
  | { name: "words" }
  | { name: "sayings" }
  | { name: "about" }
  | { name: "daily" }
  | { name: "daily-play" }
  | { name: "daily-done" }
  | { name: "passport" }
  | { name: "badges" }
  | { name: "season" }
  | { name: "season-play"; id: number }
  | { name: "season-done"; id: number };

/** ?event=nowruz (or yalda, eid-fitr, eid-adha) opens a seasonal event out of season, for trying it. */
const FORCE_EVENT = typeof location !== "undefined" ? new URLSearchParams(location.search).get("event") : null;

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
  const today = dayKey();
  const season = activeEvent(today, FORCE_EVENT);

  // A new badge is announced once.
  useEffect(() => {
    const fresh = earned(save).filter((b) => !save.badgesSeen.includes(b.id));
    if (!fresh.length) return;
    setNote(`🏅 نشان تازه: ${fresh.map((b) => b.name).join("، ")}`);
    update((s) => ({ ...s, badgesSeen: [...s.badgesSeen, ...fresh.map((b) => b.id).filter((id) => !s.badgesSeen.includes(id))] }));
  }, [save, update]);

  const share = async (level: Level, prog: LevelProgress | undefined, title: string, sub: string, note?: string) => {
    const ch = chapterFor(level.id);
    const place = ch ? placeOf(ch.id) : undefined;
    const r = await shareCard({
      title, sub, note,
      rows: squares(level, prog ?? emptyProgress()),
      img: place?.img ?? "",
      place: ch ? `${level.place}، ${ch.name}` : level.place,
    });
    const msg = shareNote(r);
    if (msg) setNote(msg);
  };
  const onCoins = () => setNote("🛒 خرید سکه و جایزه‌های بیشتر به‌زودی!");
  const go = (v: View) => {
    setView(v);
    window.scrollTo(0, 0);
  };
  const home = () => go({ name: "home" });

  const overlay = settings ? (
    <Settings save={save} update={update} sync={sync} onNote={setNote} onAccount={() => { setSettings(false); setAccount(true); }} onClose={() => setSettings(false)} />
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
    if (!ch) return wrap(<Home save={save} go={go} season={season} today={today} onSettings={openSettings} onCoins={onCoins} sync={sync} onAccount={() => setAccount(true)} />);
    if (view.name === "done")
      return wrap(
        <WithLevel id={view.id}>
          {(l) => <Done level={l} save={save} update={update} onHome={home} onPassport={() => go({ name: "passport" })}
            onShare={() => share(l, save.progress[l.id], ch.name, `${l.place} · مرحلهٔ ${fa(l.id - ch.first + 1)}`)} onNext={() => play(l.id + 1)} onJourney={() => go({ name: "journey", chapter: ch.id })} />}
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
  if (view.name === "daily-play" || view.name === "daily-done") {
    const id = dailyLevelId(today);
    const ch = chapterFor(id);
    if (!ch) return wrap(<Home save={save} go={go} season={season} today={today} onSettings={openSettings} onCoins={onCoins} sync={sync} onAccount={() => setAccount(true)} />);
    const sub = afDate(today);
    if (view.name === "daily-done")
      return wrap(
        <WithLevel id={id}>
          {(l) => (
            <Result
              seed={id}
              title="معمای امروز حل شد!"
              line={`🔥 ${fa(streak(save.dailyDone, today))} روز پشت هم. فردا معمای تازه منتظر توست.`}
              coins={dailyCoins(save.dailyDone, today)}
              note={`📍 ${l.place}`}
              onShare={() => share(l, save.daily[today], "معمای روزانه", sub, `🔥 ${fa(streak(save.dailyDone, today))} روز پشت هم`)}
              primary={{ label: "تقویم معماها", go: () => go({ name: "daily" }) }}
              secondary={{ label: "خانه", go: home }}
            />
          )}
        </WithLevel>
      );
    return wrap(
      <WithLevel id={id}>
        {(l) => (
          <Play key={`daily-${today}`} level={l} chapter={ch} save={save} update={update} track={dailyTrack(today)}
            heading={{ title: "🧩 معمای روزانه", sub: `${sub} · ${l.place}` }}
            onBack={() => go({ name: "daily" })} onDone={() => go({ name: "daily-done" })} onSettings={openSettings} onCoins={onCoins} />
        )}
      </WithLevel>
    );
  }
  if ((view.name === "season-play" || view.name === "season-done") && season) {
    const ids = eventLevelIds(season.key);
    const i = ids.indexOf(view.id);
    const ch = chapterFor(view.id);
    if (i < 0 || !ch) return wrap(<Season save={save} active={season} onPlay={(id) => go({ name: "season-play", id })} onBack={home} />);
    const label = `${season.event.emoji} ${season.event.name}`;
    const sub = `مرحلهٔ ویژهٔ ${fa(i + 1)} از ${fa(ids.length)}`;
    if (view.name === "season-done") {
      const next = ids.find((x) => !save.eventDone.includes(`${season.key}:${x}`));
      return wrap(
        <WithLevel id={view.id}>
          {(l) => (
            <Result
              seed={view.id}
              title={`${season.event.name} مبارک!`}
              line={next ? "مرحلهٔ ویژهٔ بعدی آماده است." : `همهٔ مرحله‌های ${season.event.name} را تمام کردی!`}
              coins={EVENT_COINS}
              note={`${season.event.emoji} ${sub}`}
              onShare={() => share(l, save.events[season.key]?.[l.id], label, sub)}
              primary={next ? { label: "مرحلهٔ ویژهٔ بعد", go: () => go({ name: "season-play", id: next }) } : { label: season.event.name, go: () => go({ name: "season" }) }}
              secondary={{ label: "خانه", go: home }}
            />
          )}
        </WithLevel>
      );
    }
    return wrap(
      <WithLevel id={view.id}>
        {(l) => (
          <Play key={`${season.key}-${l.id}`} level={l} chapter={ch} save={save} update={update} track={eventTrack(season.key, l.id)}
            heading={{ title: label, sub }}
            onBack={() => go({ name: "season" })} onDone={() => go({ name: "season-done", id: l.id })} onSettings={openSettings} onCoins={onCoins} />
        )}
      </WithLevel>
    );
  }
  if (view.name === "season" && season) return wrap(<Season save={save} active={season} onPlay={(id) => go({ name: "season-play", id })} onBack={home} />);
  if (view.name === "daily")
    return wrap(
      <Daily save={save} today={today} onPlay={() => go({ name: "daily-play" })} onBack={home}
        onShare={() => {
          const id = dailyLevelId(today);
          void loadLevel(id).then((l) => l && share(l, save.daily[today], "معمای روزانه", afDate(today), `🔥 ${fa(streak(save.dailyDone, today))} روز پشت هم`));
        }} />
    );
  if (view.name === "passport") return wrap(<Passport save={save} onBack={home} />);
  if (view.name === "badges") return wrap(<Badges save={save} onBack={home} />);
  if (view.name === "journey") return wrap(<Journey save={save} open={view.chapter} onPlay={play} onBack={home} />);
  if (view.name === "words") return wrap(<Words save={save} onBack={home} />);
  if (view.name === "sayings") return wrap(<Sayings save={save} onBack={home} />);
  if (view.name === "about") return wrap(<About onBack={home} />);
  return wrap(<Home save={save} go={go} season={season} today={today} onSettings={openSettings} onCoins={onCoins} sync={sync} onAccount={() => setAccount(true)} />);
}

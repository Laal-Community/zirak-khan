import { useState } from "react";
import { level } from "./game/data";
import { useSave } from "./game/store";
import { Home } from "./components/Home";
import { Play } from "./components/Play";
import { Done } from "./components/Done";
import { Words } from "./components/Words";

type View = { name: "home" } | { name: "play"; id: number } | { name: "done"; id: number } | { name: "words" };

export function App() {
  const [save, update] = useSave();
  const [view, setView] = useState<View>({ name: "home" });
  const home = () => setView({ name: "home" });

  if (view.name === "play" || view.name === "done") {
    const l = level(view.id);
    if (!l) return <Home save={save} onPlay={(id) => setView({ name: "play", id })} onWords={() => setView({ name: "words" })} />;
    if (view.name === "done")
      return <Done level={l} save={save} onHome={home} onNext={() => setView({ name: "play", id: l.id + 1 })} />;
    return <Play key={l.id} level={l} save={save} update={update} onBack={home} onDone={() => setView({ name: "done", id: l.id })} />;
  }
  if (view.name === "words") return <Words save={save} onBack={home} />;
  return <Home save={save} onPlay={(id) => setView({ name: "play", id })} onWords={() => setView({ name: "words" })} />;
}

import { useEffect, useRef, useState } from "react";
import type { SaveState } from "./types";
import { cloud, listenForAppReturn, loadRemote, merge, playerOf, saveRemote, type Player } from "./cloud";

export type SyncState = "off" | "signed-out" | "syncing" | "saved" | "error";

/** Keeps the signed-in player's save in the cloud: merge once after sign-in, then upload changes a moment later. */
export function useCloud(save: SaveState, update: (f: (s: SaveState) => SaveState) => void) {
  const [player, setPlayer] = useState<Player | null>(null);
  const [state, setState] = useState<SyncState>(cloud ? "signed-out" : "off");
  const ready = useRef(false);
  const timer = useRef<number | undefined>(undefined);
  const latest = useRef(save);
  latest.current = save;

  useEffect(() => {
    if (!cloud) return;
    void listenForAppReturn();
    const start = async (p: Player | null) => {
      setPlayer(p);
      ready.current = false;
      if (!p) return setState("signed-out");
      setState("syncing");
      try {
        const remote = await loadRemote(p.id);
        const merged = merge(latest.current, remote);
        update(() => merged);
        await saveRemote(p.id, merged);
        ready.current = true;
        setState("saved");
      } catch {
        setState("error");
      }
    };
    cloud.auth.getSession().then(({ data }) => start(playerOf(data.session)));
    const { data } = cloud.auth.onAuthStateChange((event, session) => {
      if (event === "SIGNED_IN" || event === "SIGNED_OUT") void start(playerOf(session));
    });
    return () => data.subscription.unsubscribe();
  }, [update]);

  useEffect(() => {
    if (!player || !ready.current) return;
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      setState("syncing");
      saveRemote(player.id, save).then(() => setState("saved"), () => setState("error"));
    }, 2500);
    return () => window.clearTimeout(timer.current);
  }, [save, player]);

  return { player, state };
}

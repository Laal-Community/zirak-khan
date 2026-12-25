// Sign in with Google (through Supabase) and keep the player's progress in the cloud, so it comes back on
// any phone or browser they sign in on. Only the save (levels, coins, words, sayings, settings) is stored,
// in one row per player that only they can read or change (see supabase/schema.sql).
// Without VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY the game works as before and shows no sign-in.
import { createClient, type Session, type SupabaseClient } from "@supabase/supabase-js";
import { Capacitor } from "@capacitor/core";
import type { LevelProgress, SaveState } from "./types";

const URL_ = import.meta.env.VITE_SUPABASE_URL;
const KEY_ = import.meta.env.VITE_SUPABASE_ANON_KEY;
/** The address the phone apps return to after Google (registered in AndroidManifest.xml and Info.plist). */
export const APP_RETURN = "af.laal.zirakkhan://login";
const TABLE = "zirak_saves";

export const cloud: SupabaseClient | null =
  URL_ && KEY_ ? createClient(URL_, KEY_, { auth: { flowType: "pkce", persistSession: true, detectSessionInUrl: true } }) : null;

export interface Player {
  id: string;
  name: string;
  email?: string;
  avatar?: string;
}

export const playerOf = (s: Session | null): Player | null => {
  if (!s) return null;
  const m = s.user.user_metadata ?? {};
  return { id: s.user.id, name: m.full_name || m.name || s.user.email || "بازیکن", email: s.user.email, avatar: m.avatar_url || m.picture };
};

export async function signInWithGoogle() {
  if (!cloud) return;
  if (Capacitor.isNativePlatform()) {
    const { data, error } = await cloud.auth.signInWithOAuth({ provider: "google", options: { redirectTo: APP_RETURN, skipBrowserRedirect: true } });
    if (error || !data.url) throw error ?? new Error("no url");
    const { Browser } = await import("@capacitor/browser");
    await Browser.open({ url: data.url, windowName: "_self" });
    return;
  }
  const back = window.location.origin + import.meta.env.BASE_URL;
  const { error } = await cloud.auth.signInWithOAuth({ provider: "google", options: { redirectTo: back } });
  if (error) throw error;
}

/** In the phone apps Google sends the player back to af.laal.zirakkhan://login?code=…; finish the sign-in there. */
export async function listenForAppReturn() {
  if (!cloud || !Capacitor.isNativePlatform()) return;
  const { App } = await import("@capacitor/app");
  const { Browser } = await import("@capacitor/browser");
  await App.addListener("appUrlOpen", async ({ url }) => {
    if (!url.startsWith(APP_RETURN)) return;
    const code = new URL(url.replace(APP_RETURN, "https://app/login")).searchParams.get("code");
    if (code) await cloud!.auth.exchangeCodeForSession(code);
    await Browser.close().catch(() => {});
  });
}

export async function signOut() {
  await cloud?.auth.signOut();
}

export async function loadRemote(userId: string): Promise<SaveState | null> {
  if (!cloud) return null;
  const { data, error } = await cloud.from(TABLE).select("data").eq("user_id", userId).maybeSingle();
  if (error) throw error;
  return (data?.data as SaveState | undefined) ?? null;
}

export async function saveRemote(userId: string, save: SaveState) {
  if (!cloud) return;
  const { error } = await cloud.from(TABLE).upsert({ user_id: userId, data: save, updated_at: new Date().toISOString() });
  if (error) throw error;
}

const union = <T,>(a: T[], b: T[]) => [...a, ...b.filter((x) => !a.includes(x))];
const more = (a?: LevelProgress, b?: LevelProgress) =>
  !a ? b! : !b ? a : a.found.length + a.bonus.length >= b.found.length + b.bonus.length ? a : b;

function mergeProgress<K extends string | number>(a: Record<K, LevelProgress>, b: Record<K, LevelProgress>): Record<K, LevelProgress> {
  const out = {} as Record<K, LevelProgress>;
  for (const k of new Set([...Object.keys(a), ...Object.keys(b)]) as Set<K>) out[k] = more(a[k], b[k]);
  return out;
}

/** Put two saves together so nothing the player did on either device is lost. */
export function merge(local: SaveState, remote: SaveState | null): SaveState {
  if (!remote) return local;
  const progress: SaveState["progress"] = {};
  for (const k of new Set([...Object.keys(local.progress), ...Object.keys(remote.progress ?? {})]))
    progress[Number(k)] = more(local.progress[Number(k)], remote.progress?.[Number(k)]);
  const sayingIds = new Set(local.sayings.map((s) => s.id));
  return {
    ...local,
    unlocked: Math.max(local.unlocked, remote.unlocked ?? 1),
    coins: Math.max(local.coins, remote.coins ?? 0),
    done: union(local.done, remote.done ?? []).sort((a, b) => a - b),
    words: union(remote.words ?? [], local.words),
    sayings: [...local.sayings, ...(remote.sayings ?? []).filter((s) => !sayingIds.has(s.id))],
    welcomed: union(local.welcomed, remote.welcomed ?? []),
    progress,
    daily: mergeProgress(local.daily ?? {}, remote.daily ?? {}),
    dailyDone: union(local.dailyDone ?? [], remote.dailyDone ?? []).sort(),
    golden: union(local.golden ?? [], remote.golden ?? []),
    stamps: { ...(remote.stamps ?? {}), ...(local.stamps ?? {}) },
    events: Object.fromEntries(
      [...new Set([...Object.keys(local.events ?? {}), ...Object.keys(remote.events ?? {})])].map((k) => [
        k,
        mergeProgress(local.events?.[k] ?? {}, remote.events?.[k] ?? {}),
      ]),
    ),
    eventDone: union(local.eventDone ?? [], remote.eventDone ?? []),
    badgesSeen: union(local.badgesSeen ?? [], remote.badgesSeen ?? []),
  };
}

// Installing the web game on a phone: Android/desktop Chrome hands us a prompt event; iPhone needs Safari's
// Share → Add to Home Screen. Nothing is offered inside the native apps or once the game is installed.
import { useEffect, useState } from "react";
import { Capacitor } from "@capacitor/core";

interface BIPEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

let deferred: BIPEvent | null = null;
const subs = new Set<() => void>();
const ping = () => subs.forEach((f) => f());

if (typeof window !== "undefined") {
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    deferred = e as BIPEvent;
    ping();
  });
  window.addEventListener("appinstalled", () => {
    deferred = null;
    installed = true;
    ping();
  });
}

let installed =
  typeof window !== "undefined" &&
  (window.matchMedia?.("(display-mode: standalone)").matches || (navigator as Navigator & { standalone?: boolean }).standalone === true);

export const isIOS = () =>
  /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);

export function useInstall() {
  const [, tick] = useState(0);
  useEffect(() => {
    const f = () => tick((n) => n + 1);
    subs.add(f);
    return () => void subs.delete(f);
  }, []);
  const native = Capacitor.isNativePlatform();
  const ios = !native && !installed && isIOS();
  const available = !native && !installed && (!!deferred || ios);
  const install = async () => {
    if (!deferred) return false;
    await deferred.prompt();
    const { outcome } = await deferred.userChoice;
    deferred = null;
    if (outcome === "accepted") installed = true;
    ping();
    return outcome === "accepted";
  };
  return { available, ios, canPrompt: !!deferred, install };
}

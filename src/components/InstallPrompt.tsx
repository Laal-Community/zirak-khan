import { useEffect, useState } from "react";
import { Capacitor } from "@capacitor/core";
import { CAST } from "../game/cast";

interface BIPEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

const KEY = "zirak-khan:install-later";
const DELAY_MS = 8000;
const LATER_DAYS = 3;

const standalone = () =>
  window.matchMedia?.("(display-mode: standalone)").matches || (navigator as Navigator & { standalone?: boolean }).standalone === true;
const isIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);

/** A few seconds after a visitor opens the web game, offer to install it on their phone. */
export function InstallPrompt() {
  const [ev, setEv] = useState<BIPEvent | null>(null);
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (Capacitor.isNativePlatform() || standalone()) return;
    const later = Number(localStorage.getItem(KEY) ?? 0);
    if (Date.now() - later < LATER_DAYS * 864e5) return;
    const onBip = (e: Event) => {
      e.preventDefault();
      setEv(e as BIPEvent);
    };
    window.addEventListener("beforeinstallprompt", onBip);
    const t = window.setTimeout(() => setShow(true), DELAY_MS);
    return () => {
      window.removeEventListener("beforeinstallprompt", onBip);
      window.clearTimeout(t);
    };
  }, []);

  const ios = isIOS();
  if (!show || (!ev && !ios)) return null;

  const later = () => {
    localStorage.setItem(KEY, String(Date.now()));
    setShow(false);
  };
  const install = async () => {
    if (!ev) return;
    await ev.prompt();
    await ev.userChoice;
    setEv(null);
    setShow(false);
  };

  return (
    <div className="install" role="dialog" aria-label="نصب زیرک‌خان">
      <img src={CAST.zirak.face} alt="" width={52} height={52} />
      <div className="install-text">
        <strong>زیرک‌خان را نصب کن</strong>
        {ios ? (
          <span>در Safari دکمهٔ اشتراک <b>⎙</b> و بعد «Add to Home Screen» را بزن.</span>
        ) : (
          <span>با یک لمس روی صفحهٔ گوشی‌ات می‌نشیند و سریع‌تر باز می‌شود.</span>
        )}
      </div>
      <div className="install-actions">
        {!ios && <button className="primary small" onClick={install}>نصب</button>}
        <button className="ghost small" onClick={later}>بعداً</button>
      </div>
    </div>
  );
}

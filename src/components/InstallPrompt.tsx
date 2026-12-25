import { useEffect, useState } from "react";
import { CAST } from "../game/cast";
import { useInstall } from "../game/install";

const KEY = "zirak-khan:install-later";
const DELAY_MS = 8000;
const LATER_DAYS = 3;

/** How to install: one tap on Android, or Safari's Share → Add to Home Screen on iPhone. */
export function InstallCard({ onClose }: { onClose: () => void }) {
  const { ios, canPrompt, install } = useInstall();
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
        {canPrompt && <button className="primary small" onClick={async () => { await install(); onClose(); }}>نصب</button>}
        <button className="ghost small" onClick={onClose}>{ios ? "باشه" : "بعداً"}</button>
      </div>
    </div>
  );
}

/** A few seconds after a visitor opens the web game, offer to install it once (again after three days). */
export function InstallPrompt() {
  const { available } = useInstall();
  const [show, setShow] = useState(false);
  useEffect(() => {
    const later = Number(localStorage.getItem(KEY) ?? 0);
    if (Date.now() - later < LATER_DAYS * 864e5) return;
    const t = window.setTimeout(() => setShow(true), DELAY_MS);
    return () => window.clearTimeout(t);
  }, []);
  if (!show || !available) return null;
  return (
    <InstallCard
      onClose={() => {
        localStorage.setItem(KEY, String(Date.now()));
        setShow(false);
      }}
    />
  );
}

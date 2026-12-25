import { useState } from "react";
import type { Player } from "../game/cloud";
import { signInWithGoogle, signOut } from "../game/cloud";
import type { SyncState } from "../game/useCloud";

export interface Sync {
  player: Player | null;
  state: SyncState;
}

const STATE: Record<SyncState, string> = {
  off: "",
  "signed-out": "",
  syncing: "در حال ذخیره…",
  saved: "پیشرفتت ذخیره شد",
  error: "ذخیره نشد؛ دوباره تلاش می‌شود",
};

/** Small chip on the home screen: the player's face when signed in, else a sign-in button. */
export function AccountChip({ sync, onOpen }: { sync: Sync; onOpen: () => void }) {
  if (sync.state === "off") return null;
  return (
    <button className="chip-btn account-chip" onClick={onOpen} aria-label={sync.player ? `حساب ${sync.player.name}` : "ورود با گوگل"}>
      {sync.player?.avatar ? <img src={sync.player.avatar} alt="" width={20} height={20} referrerPolicy="no-referrer" /> : <span aria-hidden="true">👤</span>}
      {sync.player ? sync.player.name.split(" ")[0] : "ورود"}
    </button>
  );
}

function GoogleMark() {
  return (
    <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
      <path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9 3.5l6.7-6.7C35.6 2.4 30.2 0 24 0 14.6 0 6.6 5.4 2.7 13.3l7.8 6C12.3 13.4 17.7 9.5 24 9.5z" />
      <path fill="#4285F4" d="M46.1 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.4c-.5 2.9-2.2 5.3-4.6 6.9l7.4 5.8c4.3-4 6.9-9.9 6.9-17.2z" />
      <path fill="#FBBC05" d="M10.5 28.7c-.5-1.4-.8-2.9-.8-4.7s.3-3.3.8-4.7l-7.8-6C1 16.6 0 20.2 0 24s1 7.4 2.7 10.7l7.8-6z" />
      <path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.4-5.8c-2.1 1.4-4.8 2.3-8.5 2.3-6.3 0-11.7-3.9-13.5-9.8l-7.8 6C6.6 42.6 14.6 48 24 48z" />
    </svg>
  );
}

/** Sign in with Google so progress follows the player to any device; or see who is signed in and sign out. */
export function AccountSheet({ sync, onClose }: { sync: Sync; onClose: () => void }) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const p = sync.player;
  return (
    <div className="sheet-backdrop" onClick={onClose}>
      <div className="sheet" role="dialog" aria-modal="true" aria-labelledby="acc-title" onClick={(e) => e.stopPropagation()}>
        <div className="sheet-head">
          <h2 id="acc-title">حساب</h2>
          <button className="icon" onClick={onClose} aria-label="بستن">×</button>
        </div>
        {p ? (
          <>
            <div className="account-row">
              {p.avatar && <img src={p.avatar} alt="" width={52} height={52} referrerPolicy="no-referrer" />}
              <div>
                <strong>{p.name}</strong>
                {p.email && <span dir="ltr">{p.email}</span>}
              </div>
            </div>
            <p className="sub">{STATE[sync.state]} · روی هر گوشی یا مرورگری که با همین حساب وارد شوی، سفرت همان‌جا ادامه پیدا می‌کند.</p>
            <button className="ghost" onClick={() => void signOut()}>خروج از حساب</button>
          </>
        ) : (
          <>
            <p className="sub">با حساب گوگل وارد شو تا مرحله‌ها، سکه‌ها و واژه‌هایت ذخیره شوند و روی گوشی دیگر هم برگردند. فقط پیشرفت بازی ذخیره می‌شود.</p>
            <button
              className="google-btn"
              disabled={busy}
              onClick={async () => {
                setBusy(true);
                setErr("");
                try {
                  await signInWithGoogle();
                } catch {
                  setErr("ورود انجام نشد. دوباره امتحان کن.");
                  setBusy(false);
                }
              }}
            >
              <GoogleMark /> ورود با گوگل
            </button>
            {err && <p className="sub bad">{err}</p>}
          </>
        )}
      </div>
    </div>
  );
}

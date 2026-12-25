import type { SaveState } from "../game/types";
import { DEFAULT_AUDIO, TRACKS, buzz, sfx, type AudioSettings } from "../game/audio";
import { fa } from "../game/engine";
import type { Sync } from "./Account";
import { canRemind, setReminder } from "../game/reminder";

interface Props {
  save: SaveState;
  update: (f: (s: SaveState) => SaveState) => void;
  sync: Sync;
  onAccount: () => void;
  onClose: () => void;
  onNote: (text: string) => void;
}

/** Sound effects, background music and vibration, each with its own switch; sound and music have a volume too. */
export function Settings({ save, update, sync, onAccount, onClose, onNote }: Props) {
  const r = save.reminder;
  const remind = async (on: boolean, hour: number) => {
    const res = await setReminder(on, hour);
    if (res === "web") return onNote("یادآوری روی اپ اندروید و iOS کار می‌کند.");
    if (res === "denied") return onNote("اجازهٔ اعلان داده نشد؛ از تنظیمات گوشی روشنش کن.");
    update((s) => ({ ...s, reminder: { on, hour } }));
    if (on) onNote(`هر روز ساعت ${fa(hour)} یادت می‌دهم 🔔`);
  };
  const a = save.audio;
  const set = (patch: Partial<AudioSettings>) => update((s) => ({ ...s, audio: { ...s.audio, ...patch } }));
  const pct = (v: number) => `${fa(Math.round(v * 100))}٪`;
  return (
    <div className="sheet-backdrop" onClick={onClose}>
      <div className="sheet" role="dialog" aria-modal="true" aria-labelledby="settings-title" onClick={(e) => e.stopPropagation()}>
        <div className="sheet-head">
          <h2 id="settings-title">تنظیمات</h2>
          <button className="icon" onClick={onClose} aria-label="بستن">×</button>
        </div>

        <section className="setting">
          <label className="switch-row">
            <span>🎵 آهنگ پس‌زمینه</span>
            <input type="checkbox" role="switch" checked={a.music} onChange={(e) => set({ music: e.target.checked })} />
          </label>
          <label className="slider-row">
            <span>بلندی آهنگ</span>
            <input type="range" min={0} max={1} step={0.05} value={a.musicVolume} disabled={!a.music}
              onChange={(e) => set({ musicVolume: Number(e.target.value) })} aria-label="بلندی آهنگ" />
            <output>{pct(a.musicVolume)}</output>
          </label>
          <div className="tracks" role="radiogroup" aria-label="آهنگ">
            {TRACKS.map((t) => (
              <button key={t.id} role="radio" aria-checked={a.track === t.id} disabled={!a.music}
                className={a.track === t.id ? "track on" : "track"} onClick={() => set({ track: t.id })}>
                {t.name}
              </button>
            ))}
          </div>
        </section>

        <section className="setting">
          <label className="switch-row">
            <span>🔔 صدای بازی</span>
            <input type="checkbox" role="switch" checked={a.sfx} onChange={(e) => set({ sfx: e.target.checked })} />
          </label>
          <label className="slider-row">
            <span>بلندی صدا</span>
            <input type="range" min={0} max={1} step={0.05} value={a.sfxVolume} disabled={!a.sfx}
              onChange={(e) => set({ sfxVolume: Number(e.target.value) })} onPointerUp={() => sfx("word")}
              aria-label="بلندی صدای بازی" />
            <output>{pct(a.sfxVolume)}</output>
          </label>
        </section>

        <section className="setting">
          <label className="switch-row">
            <span>📳 لرزش</span>
            <input type="checkbox" role="switch" checked={a.vibrate}
              onChange={(e) => { set({ vibrate: e.target.checked }); if (e.target.checked) window.setTimeout(() => buzz("medium"), 50); }} />
          </label>
        </section>

        <section className="setting">
          <label className="switch-row">
            <span>⏰ یادآوری معمای روزانه</span>
            <input type="checkbox" role="switch" checked={r.on && canRemind()} onChange={(e) => void remind(e.target.checked, r.hour)} />
          </label>
          <label className="slider-row">
            <span>ساعت</span>
            <select value={r.hour} disabled={!r.on || !canRemind()} onChange={(e) => void remind(true, Number(e.target.value))} aria-label="ساعت یادآوری">
              {Array.from({ length: 17 }, (_, i) => i + 6).map((h) => <option key={h} value={h}>{fa(h)}:۰۰</option>)}
            </select>
          </label>
          {!canRemind() && <p className="sub small">یادآوری روی خود گوشی و بدون سرور است؛ در اپ اندروید و iOS.</p>}
        </section>

        {sync.state !== "off" && (
          <button className="setting account-link" onClick={onAccount}>
            <span>👤 {sync.player ? `حساب: ${sync.player.name}` : "ورود با گوگل و ذخیرهٔ پیشرفت"}</span>
            <span aria-hidden="true">‹</span>
          </button>
        )}

        <div className="row">
          <button className="ghost" onClick={() => set({ ...DEFAULT_AUDIO })}>پیش‌فرض</button>
          <button className="primary" onClick={onClose}>تمام</button>
        </div>
        <p className="version">زیرک‌خان · نسخهٔ {fa(__APP_VERSION__)} · ساخت لعل کامیونیتی</p>
      </div>
    </div>
  );
}

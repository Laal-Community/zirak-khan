import { Capacitor } from "@capacitor/core";
import type { Level, LevelProgress } from "./types";
import { cellsOf } from "./engine";

export const GAME_URL = "https://zirak-khan.vercel.app/";

export type Square = "found" | "gold" | "hint";

/** One row per answer, one square per letter, like Wordle: green found, gold a Dari golden word, grey a hint. */
export function squares(level: Level, prog: LevelProgress): Square[][] {
  const revealed = new Set(prog.revealed);
  return level.words.map((p) => cellsOf(p).map((k) => (revealed.has(k) ? "hint" : level.dari?.[p.word] ? "gold" : "found")));
}

const EMOJI: Record<Square, string> = { found: "🟩", gold: "🟨", hint: "⬜" };

export interface ShareCard {
  /** "معمای روزانه" or the province. */
  title: string;
  /** The date, or the village and level. */
  sub: string;
  /** e.g. "🔥 ۳ روز پشت هم". */
  note?: string;
  rows: Square[][];
  /** The province's landmark, painted behind the card. */
  img: string;
  place: string;
}

/** The text that goes with the picture (or alone, where pictures can't be shared). */
export function shareText(c: ShareCard): string {
  const grid = c.rows.map((r) => r.map((s) => EMOJI[s]).join("")).join("\n");
  return [`زیرک‌خان · ${c.title}`, c.sub, c.note, grid, GAME_URL].filter(Boolean).join("\n");
}

const COLORS: Record<Square, string> = { found: "#4f7a3a", gold: "#d9a23a", hint: "#cfc6b6" };

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((ok) => {
    const img = new Image();
    img.onload = () => ok(img);
    img.onerror = () => ok(null);
    img.src = src;
  });
}

/** A square picture for WhatsApp and Facebook: the province's landmark, the title and the squares. */
export async function drawCard(c: ShareCard): Promise<Blob> {
  const S = 1080;
  const cv = document.createElement("canvas");
  cv.width = S;
  cv.height = S;
  const g = cv.getContext("2d")!;
  try {
    await document.fonts.load('900 64px "Vazirmatn Variable"');
  } catch { /* the default font still works */ }
  const font = (w: number, px: number) => `${w} ${px}px "Vazirmatn Variable", Vazirmatn, Tahoma, sans-serif`;

  g.fillStyle = "#f3e6cc";
  g.fillRect(0, 0, S, S);
  const img = await loadImage(c.img);
  if (img) {
    const h = S * 0.5;
    const k = Math.max(S / img.width, h / img.height);
    g.drawImage(img, (S - img.width * k) / 2, 0, img.width * k, img.height * k);
    const fade = g.createLinearGradient(0, h * 0.35, 0, h);
    fade.addColorStop(0, "rgba(243,230,204,0)");
    fade.addColorStop(1, "rgba(243,230,204,1)");
    g.fillStyle = fade;
    g.fillRect(0, 0, S, h + 2);
  }
  g.strokeStyle = "#d9a23a";
  g.lineWidth = 10;
  g.strokeRect(28, 28, S - 56, S - 56);

  g.direction = "rtl";
  g.textAlign = "center";
  g.fillStyle = "#a3322a";
  g.font = font(900, 84);
  g.fillText("زیرک‌خان", S / 2, 150);
  g.fillStyle = "#3b2416";
  g.font = font(800, 58);
  g.fillText(c.title, S / 2, 430);
  g.fillStyle = "#5a3219";
  g.font = font(600, 38);
  g.fillText(c.sub, S / 2, 490);
  if (c.note) {
    g.font = font(800, 40);
    g.fillText(c.note, S / 2, 545);
  }

  // The squares, right to left like the board.
  const rows = c.rows.slice(0, 7);
  const most = Math.max(...rows.map((r) => r.length), 1);
  const size = Math.min(58, Math.floor(620 / most));
  const gap = 10;
  let y = 590;
  for (const r of rows) {
    const w = r.length * size + (r.length - 1) * gap;
    let x = S / 2 + w / 2 - size;
    for (const s of r) {
      g.fillStyle = COLORS[s];
      g.beginPath();
      g.roundRect(x, y, size, size, 10);
      g.fill();
      x -= size + gap;
    }
    y += size + gap;
  }

  g.fillStyle = "#7d6247";
  g.font = font(600, 30);
  g.fillText(`📍 ${c.place} · ${GAME_URL.replace(/^https:\/\/|\/$/g, "")}`, S / 2, S - 70);

  return new Promise((ok, fail) => cv.toBlob((b) => (b ? ok(b) : fail(new Error("no image"))), "image/png"));
}

const toBase64 = (b: Blob) =>
  new Promise<string>((ok, fail) => {
    const r = new FileReader();
    r.onload = () => ok(String(r.result).split(",")[1] ?? "");
    r.onerror = () => fail(r.error);
    r.readAsDataURL(b);
  });

/** Shares the picture and text; falls back to saving the picture and copying the text. */
export async function shareCard(c: ShareCard): Promise<"shared" | "saved" | "failed"> {
  const text = shareText(c);
  try {
    const blob = await drawCard(c);
    const name = `zirak-khan-${Date.now()}.png`;
    if (Capacitor.isNativePlatform()) {
      const [{ Filesystem, Directory }, { Share }] = await Promise.all([import("@capacitor/filesystem"), import("@capacitor/share")]);
      const file = await Filesystem.writeFile({ path: name, data: await toBase64(blob), directory: Directory.Cache });
      await Share.share({ title: "زیرک‌خان", text, files: [file.uri], dialogTitle: "اشتراک نتیجه" });
      return "shared";
    }
    const file = new File([blob], name, { type: "image/png" });
    if (navigator.canShare?.({ files: [file] })) {
      await navigator.share({ files: [file], text, title: "زیرک‌خان" });
      return "shared";
    }
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = name;
    a.click();
    window.setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    await navigator.clipboard?.writeText(text).catch(() => {});
    return "saved";
  } catch (e) {
    if ((e as Error)?.name === "AbortError") return "shared";
    return "failed";
  }
}

export const shareNote = (r: "shared" | "saved" | "failed") =>
  r === "saved" ? `تصویر ذخیره شد و متن کپی شد؛ در واتس‌اپ یا فیس‌بوک بگذار.` : r === "failed" ? "اشتراک نشد؛ دوباره بزن." : null;


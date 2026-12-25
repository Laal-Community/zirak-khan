// The three characters of Zirak Khan: the old storyteller and two children who travel with the player.

export type Who = "zirak" | "pari" | "omid";

const art = (f: string) => `${import.meta.env.BASE_URL}art/${f}`;

export const CAST: Record<Who, { name: string; full: string; face: string; role: string }> = {
  zirak: { name: "زیرک‌خان", full: art("baba.webp"), face: art("baba-face.webp"), role: "قصه‌گوی سفر؛ هر واژه را با یک قصه به یاد دارد." },
  pari: { name: "پری", full: art("girl.webp"), face: art("girl-face.webp"), role: "دفترچه‌اش پر از واژه‌های تازه است." },
  omid: { name: "امید", full: art("boy.webp"), face: art("boy-face.webp"), role: "عاشق سفر و معمای سخت." },
};

export const BACKDROP = art("valley.webp");

/** Pick one line, the same for the same seed, so a level always greets the same way. */
export const pick = <T,>(xs: T[], seed: number): T => xs[Math.abs(seed) % xs.length];

export const CHEERS: Record<Who, string[]> = {
  zirak: ["آفرین بچیم!", "شاباش، زیرک شدی!", "دست مریزاد!", "خوب پیش می‌روی."],
  pari: ["عالی بود!", "این را در دفترچه‌ام نوشتم!", "یک قدم نزدیک‌تر شدیم.", "واه، چه زود!"],
  omid: ["زنده باشی!", "بزن بریم مرحلهٔ بعد!", "این یکی سخت بود، ولی بردیم!", "ما تیم خوبی هستیم!"],
};

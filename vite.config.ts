import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";
import { readFileSync } from "node:fs";

const version = JSON.parse(readFileSync(new URL("./package.json", import.meta.url), "utf8")).version as string;

// GitHub Pages serves the game from /zirak-khan/; Vercel serves it from the domain root.
// BASE_PATH overrides both ("./" for the Android and iOS apps).
const base = process.env.BASE_PATH ?? (process.env.VERCEL ? "/" : "/zirak-khan/");

export default defineConfig({
  base,
  define: { __APP_VERSION__: JSON.stringify(version) },
  plugins: [
    react(),
    VitePWA({
      registerType: "autoUpdate",
      includeAssets: ["icons/apple-touch-icon.png", "icons/favicon.png"],
      manifest: {
        name: "زیرک‌خان",
        short_name: "زیرک‌خان",
        description: "بازی واژه به دری از لعل کامیونیتی: با زیرک‌خان در ۳۴ ولایت افغانستان سفر کن و هزاران جدول واژه را حل کن.",
        lang: "fa",
        dir: "rtl",
        start_url: ".",
        scope: ".",
        display: "standalone",
        orientation: "portrait",
        background_color: "#f3e6cc",
        theme_color: "#7a2e1d",
        icons: [
          { src: "icons/icon-192.png", sizes: "192x192", type: "image/png" },
          { src: "icons/icon-512.png", sizes: "512x512", type: "image/png" },
          { src: "icons/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
        ],
      },
      workbox: { globPatterns: ["**/*.{js,css,html,png,svg,webp,woff2,json}"], maximumFileSizeToCacheInBytes: 4 * 1024 * 1024 },
    }),
  ],
  test: { environment: "node" },
});

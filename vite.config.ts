import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";

// GitHub Pages serves the game from /zirak-khan/; BASE_PATH overrides it (e.g. "/" for a custom domain).
const base = process.env.BASE_PATH ?? "/zirak-khan/";

export default defineConfig({
  base,
  plugins: [
    react(),
    VitePWA({
      registerType: "autoUpdate",
      includeAssets: ["icons/apple-touch-icon.png", "icons/favicon.png"],
      manifest: {
        name: "زیرک‌خان",
        short_name: "زیرک‌خان",
        description: "بازی واژه به دری: حرف‌ها را به هم وصل کن، جدول را پر کن و واژه‌های دری را بشناس.",
        lang: "fa",
        dir: "rtl",
        start_url: ".",
        scope: ".",
        display: "standalone",
        orientation: "portrait",
        background_color: "#140c1c",
        theme_color: "#140c1c",
        icons: [
          { src: "icons/icon-192.png", sizes: "192x192", type: "image/png" },
          { src: "icons/icon-512.png", sizes: "512x512", type: "image/png" },
          { src: "icons/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
        ],
      },
      workbox: { globPatterns: ["**/*.{js,css,html,png,svg,woff2}"] },
    }),
  ],
  test: { environment: "node" },
});

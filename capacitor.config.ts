import type { CapacitorConfig } from "@capacitor/cli";

// The Android and iOS apps wrap the same build as the web game (npm run build:app).
const config: CapacitorConfig = {
  appId: "af.laal.zirakkhan",
  appName: "زیرک‌خان",
  webDir: "dist",
  backgroundColor: "#f3e6cc",
  android: { backgroundColor: "#f3e6cc" },
  ios: { backgroundColor: "#f3e6cc", contentInset: "never" },
};

export default config;

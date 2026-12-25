import { Capacitor } from "@capacitor/core";
import { LocalNotifications } from "@capacitor/local-notifications";

const ID = 7;

/** Reminders are scheduled on the phone itself (Android and iOS app); nothing is sent from a server. */
export const canRemind = () => Capacitor.isNativePlatform();

export async function setReminder(on: boolean, hour: number): Promise<"ok" | "denied" | "web"> {
  if (!canRemind()) return "web";
  try {
    await LocalNotifications.cancel({ notifications: [{ id: ID }] });
    if (!on) return "ok";
    const perm = await LocalNotifications.requestPermissions();
    if (perm.display !== "granted") return "denied";
    await LocalNotifications.schedule({
      notifications: [
        {
          id: ID,
          title: "زیرک‌خان",
          body: "معمای امروز منتظر توست 🧩 زنجیره‌ات را نگه دار!",
          schedule: { on: { hour, minute: 0 } },
        },
      ],
    });
    return "ok";
  } catch {
    return "denied";
  }
}

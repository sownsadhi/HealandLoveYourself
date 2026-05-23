// Daily reminder scheduling. Best-effort: silently no-ops if not permitted.

import * as Notifications from "expo-notifications";
import { Platform } from "react-native";

const CHANNEL_ID = "haly-daily";

export async function ensurePermissions(): Promise<boolean> {
  try {
    const settings = await Notifications.getPermissionsAsync();
    if (settings.granted) return true;
    if (!settings.canAskAgain) return false;
    const req = await Notifications.requestPermissionsAsync();
    return req.granted;
  } catch {
    return false;
  }
}

export async function scheduleDailyReminder(time: string) {
  try {
    const [hh, mm] = time.split(":").map((n) => parseInt(n, 10));
    if (Number.isNaN(hh) || Number.isNaN(mm)) return false;

    if (Platform.OS === "android") {
      await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
        name: "Daily Practice",
        importance: Notifications.AndroidImportance.DEFAULT,
        sound: undefined,
      });
    }

    await Notifications.cancelAllScheduledNotificationsAsync();
    await Notifications.scheduleNotificationAsync({
      content: {
        title: "A gentle reminder",
        body: "Your healing practice is here when you're ready.",
        sound: undefined,
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DAILY,
        hour: hh,
        minute: mm,
      },
    });
    return true;
  } catch {
    return false;
  }
}

export async function cancelDailyReminder() {
  try {
    await Notifications.cancelAllScheduledNotificationsAsync();
    return true;
  } catch {
    return false;
  }
}

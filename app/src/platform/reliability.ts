/**
 * Checks that the Android alarm will really fire: notifications allowed, exact
 * alarms allowed, and battery optimisation not deferring the app.
 * Returns null in a browser (no system alarms there).
 */
import { Capacitor, registerPlugin } from '@capacitor/core';
import { LocalNotifications } from '@capacitor/local-notifications';

/** android/.../AlarmReliabilityPlugin.java */
const Native = registerPlugin<{
  batteryStatus(): Promise<{ unrestricted: boolean }>;
  openBatterySettings(): Promise<void>;
  setWakeAlarms(o: { times: number[]; repeats: number[] }): Promise<{ set: number }>;
  stopRinging(o: { suppressMinutes: number }): Promise<void>;
}>('AlarmReliability');

/**
 * Android: register wake-up alarms as system alarm clocks that ring until the
 * user opens the app (AlarmReliabilityPlugin.java, WakeAlarmReceiver.java).
 * Returns how many were set; -1 off Android or on failure.
 */
export async function setWakeAlarms(alarms: { at: Date; repeat: number }[]): Promise<number> {
  if (!Capacitor.isNativePlatform()) return -1;
  try {
    return (await Native.setWakeAlarms({ times: alarms.map((a) => a.at.getTime()), repeats: alarms.map((a) => a.repeat) })).set;
  } catch (e) {
    console.warn('Could not set alarm clocks', e);
    return -1;
  }
}

/** The in-app alarm screen is on screen and ringing: silence the notification for a while. */
export async function stopRinging(): Promise<void> {
  if (!Capacitor.isNativePlatform()) return;
  await Native.stopRinging({ suppressMinutes: 10 }).catch(() => undefined);
}

/** The alarm screen was left (hidden) without dealing with the alarm: let the repeats ring again. */
export async function releaseRinging(): Promise<void> {
  if (!Capacitor.isNativePlatform()) return;
  await Native.stopRinging({ suppressMinutes: 0 }).catch(() => undefined);
}

export interface AlarmHealth { notifications: boolean; exact: boolean; battery: boolean }

export async function alarmHealth(): Promise<AlarmHealth | null> {
  if (!Capacitor.isNativePlatform()) return null;
  const [perm, exact, battery] = await Promise.all([
    LocalNotifications.checkPermissions().catch(() => ({ display: 'denied' })),
    LocalNotifications.checkExactNotificationSetting().catch(() => ({ exact_alarm: 'granted' })),
    Native.batteryStatus().catch(() => ({ unrestricted: true })),
  ]);
  return { notifications: perm.display === 'granted', exact: exact.exact_alarm === 'granted', battery: battery.unrestricted };
}

export const healthy = (h: AlarmHealth | null) => !h || (h.notifications && h.exact && h.battery);

export const fixNotifications = () => LocalNotifications.requestPermissions();
export const fixExactAlarms = () => LocalNotifications.changeExactNotificationSetting();
export const fixBattery = () => Native.openBatterySettings();

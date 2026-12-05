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
  setWakeAlarms(o: { times: number[] }): Promise<{ set: number }>;
}>('AlarmReliability');

/** Register wake-up times as system alarm clocks (Android). See AlarmReliabilityPlugin.java. */
export async function setWakeAlarms(times: Date[]): Promise<void> {
  if (!Capacitor.isNativePlatform()) return;
  await Native.setWakeAlarms({ times: times.map((t) => t.getTime()) }).catch((e) => console.warn('setAlarmClock failed', e));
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

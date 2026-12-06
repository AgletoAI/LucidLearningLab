/**
 * Reminders and alarms.
 *
 * - In the Android app (Capacitor), uses native exact local notifications, which
 *   fire even when the app is closed.
 * - In a browser/PWA there is no reliable way to schedule notifications while
 *   closed without a push server (which would break the no-server rule), so
 *   reminders fire only while the app is open, and Night mode keeps the app
 *   open overnight.
 */
import { Capacitor } from '@capacitor/core';
import { setWakeAlarms } from './reliability';
import { LocalNotifications } from '@capacitor/local-notifications';
import { isPaused, planNight, realityChecksAllowed, realityPrompt } from '../engine/protocol';
import { addDays, dateKey, minutesOf, nightTimeToDate, tonightKey } from '../engine/time';
import type { Data, DateKey } from '../types';

function native(): typeof LocalNotifications | null {
  return Capacitor.isNativePlatform() ? LocalNotifications : null;
}

/** The part of Night mode's saved session that decides the real alarm time. */
export interface NightOverride { night: DateKey; stage: string; wbtb: boolean; alarmAt: number | null }

/** Night mode keeps its session in localStorage (see screens/Night.tsx). */
export function readNightOverride(): NightOverride | null {
  try {
    const s = JSON.parse(localStorage.getItem('lll-night-session') ?? 'null');
    return s && typeof s.night === 'string' ? s : null;
  } catch {
    return null;
  }
}

/** A morning nap in progress (screens/Nap.tsx keeps it in localStorage). */
export interface NapSession {
  date: DateKey;
  stage: 'up' | 'technique' | 'guiding' | 'napping' | 'alarm';
  upStartedAt: number;
  napAlarmAt: number | null;
}
export const NAP_KEY = 'lll-nap-session';

export function readNapSession(): NapSession | null {
  try {
    const s = JSON.parse(localStorage.getItem(NAP_KEY) ?? 'null');
    return s && typeof s.date === 'string' ? s : null;
  } catch {
    return null;
  }
}

/** Repeat the wake-up alarm a few minutes apart until the user deals with it. */
const ALARM_REPEATS_MIN = [0, 3, 6];

export const isNativeApp = () => native() !== null;

export interface Planned { id: number; at: Date; title: string; body: string; url: string; alarm?: boolean; repeat?: number }

/**
 * The wake-up alarm for the night ending on `morning`, or null if there is none
 * (not a wake-up night, already handled or skipped, or Night mode has no alarm).
 */
export function nightAlarm(data: Data, morning: DateKey, override: NightOverride | null): { at: Date; technique: string } | null {
  const p = data.profile;
  if (!p) return null;
  const log = data.nights.find((n) => n.date === morning);
  if (log?.wbtbDone || log?.skippedReason) return null;
  if (override && override.night === morning && override.stage !== 'evening') {
    // Night mode is running for this night: it knows the real lights-out time.
    return override.wbtb && override.stage === 'sleeping' && override.alarmAt ? { at: new Date(override.alarmAt), technique: 'wake-up' } : null;
  }
  const plan = planNight(data, morning);
  if (!plan.wbtb || plan.alarmOffsetMin === null) return null;
  return { at: nightTimeToDate(morning, p.bedtime, plan.alarmOffsetMin), technique: plan.technique.toUpperCase() };
}

/** How long after the alarm time opening the app still lands on the alarm screen. */
export const RINGING_WINDOW_MIN = 30;

/** If a wake-up alarm is due right now and not yet dealt with, its time. */
export function ringingAlarm(data: Data, now: Date, override: NightOverride | null = null): Date | null {
  const today = dateKey(now);
  for (const morning of [today, addDays(today, 1)]) {
    const a = nightAlarm(data, morning, override);
    if (a && a.at <= now && now.getTime() - a.at.getTime() < RINGING_WINDOW_MIN * 60_000) return a.at;
  }
  return null;
}

/** Everything that should fire over the next 7 days. Pure — easy to inspect. */
export function upcoming(data: Data, now: Date, override: NightOverride | null = null, nap: NapSession | null = null): Planned[] {
  const p = data.profile;
  if (!p) return [];
  const out: Planned[] = [];
  const today = dateKey(now);
  for (let i = 0; i < 7; i++) {
    const day = addDays(today, i);
    const [y, m, d] = day.split('-').map(Number);
    const at = (t: string, plus = 0) => new Date(y, m - 1, d, 0, minutesOf(t) + plus);
    // A pause (including the one a monthly check-in can start) means no reminders at all.
    if (isPaused(data.state, day)) continue;

    out.push({ id: 1000 + i, at: at(p.waketime, 5), title: 'Capture your dreams',
      body: 'Before you move: replay the dream, then record it. No dream? One tap still counts.', url: '#/capture' });
    out.push({ id: 2000 + i, at: at(p.bedtime, -30), title: 'Evening routine (2 min)',
      body: 'Set your intention and check tonight\'s plan.', url: '#/night' });

    const span = minutesOf(p.rc.end) - minutesOf(p.rc.start);
    for (let k = 0; k < p.rc.perDay && span > 0 && realityChecksAllowed(data, day); k++) {
      // Spread evenly with a little deterministic jitter so prompts aren't predictable,
      // but never outside the window the user chose.
      const jitter = ((i * 37 + k * 53) % 41) - 20;
      const offset = Math.max(0, Math.min(span, Math.round(((k + 0.5) * span) / p.rc.perDay) + jitter));
      out.push({ id: 3000 + i * 20 + k, at: at(p.rc.start, offset), title: 'Am I dreaming?',
        body: realityPrompt(data.dreams, i * 7 + k), url: '#/check' });
    }

  }

  // Wake-up alarms. Start from the night in progress (morning = today) so an
  // alarm still ahead after midnight is scheduled too.
  // Planned nights are fed forward as if done, so the planner's rules (never
  // consecutive, weekly quota) also hold across the nights it projects.
  let sim: Data = data;
  for (let i = 0; i <= 7; i++) {
    const morning = addDays(today, i);
    const a = nightAlarm(sim, morning, override);
    // Keep the night while any repeat is still ahead: syncNative replaces every
    // pending notification, so dropping it here would cancel the repeats.
    if (!a || a.at.getTime() + ALARM_REPEATS_MIN[ALARM_REPEATS_MIN.length - 1] * 60_000 <= now.getTime()) continue;
    sim = { ...sim, nights: [...sim.nights, {
      date: morning, wbtbPlanned: true, wbtbDone: true, skippedReason: null, alarmAt: null, wakeMinutesPlanned: null,
      wakeMinutesActual: null, technique: null, cue: false, fellAsleepMin: null,
    }] };
    ALARM_REPEATS_MIN.forEach((plus, k) => {
      out.push({ id: 4000 + i * 10 + k, at: new Date(a.at.getTime() + plus * 60_000), title: k ? 'Still time to wake up' : 'Wake-up time',
        body: k ? 'Sit up and open the app — or skip tonight from there.' : `Time for your ${a.technique} session. Open the app.`, url: '#/night', alarm: true, repeat: k });
    });
  }
  // Morning nap alarm (same ringing alarm and repeats as the night alarm).
  if (nap?.stage === 'napping' && nap.napAlarmAt) {
    ALARM_REPEATS_MIN.forEach((plus, k) => {
      out.push({ id: 4900 + k, at: new Date(nap.napAlarmAt! + plus * 60_000), title: k ? 'Still time to wake up' : 'Nap over: capture your dream',
        body: 'Before you move: replay the dream, then record it.', url: '#/nap', alarm: true, repeat: k });
    });
  }
  return out.filter((x) => x.at > now).sort((a, b) => a.at.getTime() - b.at.getTime());
}

export async function requestPermission(): Promise<boolean> {
  const n = native();
  if (n) return (await n.requestPermissions()).display === 'granted';
  if (!('Notification' in window)) return false;
  if (Notification.permission === 'granted') return true;
  return (await Notification.requestPermission()) === 'granted';
}

/** Re-plan all native notifications. Call on launch and after changes. */
/**
 * Which notifications to schedule, given how many native alarm clocks were set.
 * If every alarm became a native alarm clock, the plain notification alarms are
 * dropped (they would ring twice); otherwise they stay as the fallback.
 */
export function toSchedule(all: Planned[], nativeSet: number): Planned[] {
  const alarms = all.filter((x) => x.alarm).length;
  return nativeSet >= 0 && nativeSet === alarms ? all.filter((x) => !x.alarm) : all;
}

export async function syncNative(data: Data): Promise<void> {
  const n = native();
  if (!n) return;
  try {
    await n.createChannel({ id: 'alarms', name: 'Wake-up alarms', importance: 5, sound: 'alarm.wav', vibration: true, visibility: 1 });
    await n.createChannel({ id: 'reminders', name: 'Reminders', importance: 3, vibration: true });
    const pending = await n.getPending();
    if (pending.notifications.length) await n.cancel({ notifications: pending.notifications.map((x) => ({ id: x.id })) });
    const all = upcoming(data, new Date(), readNightOverride(), readNapSession());
    // The native alarm (setAlarmClock + a ringing notification) replaces the
    // plain notification alarms. Keep those only as a fallback if it failed.
    const alarms = all.filter((x) => x.alarm);
    const nativeSet = await setWakeAlarms(alarms.map((x) => ({ at: x.at, repeat: x.repeat ?? 0 })));
    const list = toSchedule(all, nativeSet);
    await n.schedule({
      notifications: list.map((x) => ({
        id: x.id,
        title: x.title,
        body: x.body,
        schedule: { at: x.at, allowWhileIdle: true },
        channelId: x.alarm ? 'alarms' : 'reminders',
        extra: { url: x.url },
        sound: x.alarm ? 'alarm.wav' : undefined,
        autoCancel: true,
      })),
    });
  } catch (e) {
    console.warn('Could not schedule notifications', e);
  }
}

let tapListener = false;
/** Open the right screen when a notification is tapped (Android app). */
export function listenForTaps(): void {
  const n = native();
  if (!n || tapListener) return;
  tapListener = true;
  void n.addListener('localNotificationActionPerformed', (a) => {
    const url = (a.notification.extra as { url?: string } | undefined)?.url;
    if (url) location.hash = url;
  });
}

/** While the app is open in a browser, fire due reminders as in-page notifications. */
export function startInAppReminders(getData: () => Data, onDue: (p: Planned) => void): () => void {
  if (native()) return () => {};
  // Ids repeat from day to day (they count days from "today"), so a reminder is identified by id and time.
  const fired = new Set<string>();
  const tick = () => {
    const now = new Date();
    for (const p of upcoming(getData(), new Date(now.getTime() - 60_000))) {
      const due = p.at.getTime() <= now.getTime() && now.getTime() - p.at.getTime() < 10 * 60_000;
      const key = `${p.id}@${p.at.getTime()}`;
      if (due && !fired.has(key) && !p.alarm) {
        fired.add(key);
        onDue(p);
        if ('Notification' in window && Notification.permission === 'granted' && document.hidden) {
          navigator.serviceWorker?.ready.then((r) => r.showNotification(p.title, { body: p.body, data: { url: p.url } }));
        }
      }
    }
  };
  const id = window.setInterval(tick, 30_000);
  tick();
  return () => window.clearInterval(id);
}

export { tonightKey };

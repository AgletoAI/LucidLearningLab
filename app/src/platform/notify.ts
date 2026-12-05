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
import { planNight, realityPrompt } from '../engine/protocol';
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

/** Repeat the wake-up alarm a few minutes apart until the user deals with it. */
const ALARM_REPEATS_MIN = [0, 3, 6];

export const isNativeApp = () => native() !== null;

export interface Planned { id: number; at: Date; title: string; body: string; url: string; alarm?: boolean }

/** Everything that should fire over the next 7 days. Pure — easy to inspect. */
export function upcoming(data: Data, now: Date, override: NightOverride | null = null): Planned[] {
  const p = data.profile;
  if (!p) return [];
  const out: Planned[] = [];
  const today = dateKey(now);
  for (let i = 0; i < 7; i++) {
    const day = addDays(today, i);
    const [y, m, d] = day.split('-').map(Number);
    const at = (t: string, plus = 0) => new Date(y, m - 1, d, 0, minutesOf(t) + plus);

    out.push({ id: 1000 + i, at: at(p.waketime, 5), title: 'Capture your dreams',
      body: 'Before you move: replay the dream, then record it. No dream? One tap still counts.', url: '#/capture' });
    out.push({ id: 2000 + i, at: at(p.bedtime, -30), title: 'Evening routine (2 min)',
      body: 'Set your intention and check tonight\'s plan.', url: '#/night' });

    const span = minutesOf(p.rc.end) - minutesOf(p.rc.start);
    for (let k = 0; k < p.rc.perDay && span > 0; k++) {
      // Spread evenly with a little deterministic jitter so prompts aren't predictable.
      const jitter = ((i * 37 + k * 53) % 41) - 20;
      const offset = Math.round(((k + 0.5) * span) / p.rc.perDay) + jitter;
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
    const log = data.nights.find((n) => n.date === morning);
    if (log?.wbtbDone || log?.skippedReason) continue;
    let alarmAt: Date | null = null;
    let technique = 'wake-up';
    if (override && override.night === morning) {
      // Night mode is running for this night: it knows the real lights-out time.
      if (override.wbtb && override.stage === 'sleeping' && override.alarmAt) alarmAt = new Date(override.alarmAt);
    } else {
      const plan = planNight(sim, morning);
      if (plan.wbtb && plan.alarmOffsetMin !== null) {
        alarmAt = nightTimeToDate(morning, p.bedtime, plan.alarmOffsetMin);
        technique = plan.technique.toUpperCase();
      }
    }
    if (!alarmAt || alarmAt <= now) continue;
    sim = { ...sim, nights: [...sim.nights, {
      date: morning, wbtbPlanned: true, wbtbDone: true, skippedReason: null, alarmAt: null, wakeMinutesPlanned: null,
      wakeMinutesActual: null, technique: null, cue: false, fellAsleepMin: null,
    }] };
    ALARM_REPEATS_MIN.forEach((plus, k) => {
      out.push({ id: 4000 + i * 10 + k, at: new Date(alarmAt.getTime() + plus * 60_000), title: k ? 'Still time to wake up' : 'Wake-up time',
        body: k ? 'Sit up and open the app — or skip tonight from there.' : `Time for your ${technique} session. Open the app.`, url: '#/night', alarm: true });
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
export async function syncNative(data: Data): Promise<void> {
  const n = native();
  if (!n) return;
  try {
    await n.createChannel({ id: 'alarms', name: 'Wake-up alarms', importance: 5, sound: 'alarm.wav', vibration: true, visibility: 1 });
    await n.createChannel({ id: 'reminders', name: 'Reminders', importance: 3, vibration: true });
    const pending = await n.getPending();
    if (pending.notifications.length) await n.cancel({ notifications: pending.notifications.map((x) => ({ id: x.id })) });
    const list = upcoming(data, new Date(), readNightOverride());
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
    await setWakeAlarms(list.filter((x) => x.alarm).map((x) => x.at));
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
  const fired = new Set<number>();
  const tick = () => {
    const now = new Date();
    for (const p of upcoming(getData(), new Date(now.getTime() - 60_000))) {
      const due = p.at.getTime() <= now.getTime() && now.getTime() - p.at.getTime() < 10 * 60_000;
      if (due && !fired.has(p.id) && !p.alarm) {
        fired.add(p.id);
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

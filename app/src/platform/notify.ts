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
import { planNight, realityPrompt } from '../engine/protocol';
import { addDays, dateKey, minutesOf, nightTimeToDate, tonightKey } from '../engine/time';
import type { Data } from '../types';

interface NativeNotifications {
  schedule(o: { notifications: unknown[] }): Promise<unknown>;
  cancel(o: { notifications: { id: number }[] }): Promise<unknown>;
  getPending(): Promise<{ notifications: { id: number }[] }>;
  requestPermissions(): Promise<{ display: string }>;
  createChannel?(c: unknown): Promise<unknown>;
}

function native(): NativeNotifications | null {
  const cap = (window as unknown as { Capacitor?: { isNativePlatform?: () => boolean; Plugins?: Record<string, unknown> } }).Capacitor;
  if (!cap?.isNativePlatform?.()) return null;
  return (cap.Plugins?.LocalNotifications as NativeNotifications) ?? null;
}

export const isNativeApp = () => native() !== null;

export interface Planned { id: number; at: Date; title: string; body: string; url: string; alarm?: boolean }

/** Everything that should fire over the next 7 days. Pure — easy to inspect. */
export function upcoming(data: Data, now: Date): Planned[] {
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

    const morning = addDays(day, 1);
    const plan = planNight(data, morning);
    if (plan.wbtb && plan.alarmOffsetMin !== null) {
      out.push({ id: 4000 + i, at: nightTimeToDate(morning, p.bedtime, plan.alarmOffsetMin), title: 'Wake-up time',
        body: `Time for your ${plan.technique.toUpperCase()} session. Open the app.`, url: '#/night', alarm: true });
    }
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
    await n.createChannel?.({ id: 'alarms', name: 'Wake-up alarms', importance: 5, sound: 'alarm.wav', vibration: true });
    await n.createChannel?.({ id: 'reminders', name: 'Reminders', importance: 3, vibration: true });
    const pending = await n.getPending();
    if (pending.notifications.length) await n.cancel({ notifications: pending.notifications.map((x) => ({ id: x.id })) });
    const list = upcoming(data, new Date());
    await n.schedule({
      notifications: list.map((x) => ({
        id: x.id,
        title: x.title,
        body: x.body,
        schedule: { at: x.at, allowWhileIdle: true },
        channelId: x.alarm ? 'alarms' : 'reminders',
        extra: { url: x.url },
        ongoing: !!x.alarm,
        autoCancel: true,
      })),
    });
  } catch (e) {
    console.warn('Could not schedule notifications', e);
  }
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

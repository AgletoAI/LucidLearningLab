import type { ClockTime, DateKey } from '../types';

const pad = (n: number) => String(n).padStart(2, '0');

export function dateKey(d: Date): DateKey {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function parseKey(key: DateKey): Date {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function addDays(key: DateKey, days: number): DateKey {
  const d = parseKey(key);
  d.setDate(d.getDate() + days);
  return dateKey(d);
}

export function daysBetween(a: DateKey, b: DateKey): number {
  return Math.round((parseKey(b).getTime() - parseKey(a).getTime()) / 86_400_000);
}

export function weekday(key: DateKey): number {
  return parseKey(key).getDay();
}

export function minutesOf(t: ClockTime): number {
  const [h, m] = t.split(':').map(Number);
  return h * 60 + m;
}

export function clockOf(minutes: number): ClockTime {
  const m = ((Math.round(minutes) % 1440) + 1440) % 1440;
  return `${pad(Math.floor(m / 60))}:${pad(m % 60)}`;
}

/** Minutes from bedtime to wake time, crossing midnight if needed. */
export function sleepWindow(bedtime: ClockTime, waketime: ClockTime): number {
  const diff = minutesOf(waketime) - minutesOf(bedtime);
  return diff <= 0 ? diff + 1440 : diff;
}

/**
 * The morning the current night ends on. Before the usual wake time we are
 * still inside last night, so it is today's date; from the wake time on,
 * "tonight" is the coming night, which ends tomorrow morning.
 */
export function tonightKey(now: Date, waketime: ClockTime = '12:00'): DateKey {
  // E.g. at a 4 a.m. wake-up alarm, or going to bed at 1 a.m., we are still inside last night.
  const key = dateKey(now);
  return now.getHours() * 60 + now.getMinutes() < minutesOf(waketime) ? key : addDays(key, 1);
}

/** The morning whose check-in is due now (today's date until 15:00, then still today). */
export function todayKey(now: Date): DateKey {
  return dateKey(now);
}

/** Absolute Date for a clock time on the night that ends on `morning`. */
export function nightTimeToDate(morning: DateKey, bedtime: ClockTime, offsetFromBedMin: number): Date {
  const prev = parseKey(addDays(morning, -1));
  const bedMin = minutesOf(bedtime);
  // Bedtimes before noon are after midnight, i.e. on the morning's date.
  const base = bedMin < 12 * 60 ? parseKey(morning) : prev;
  return new Date(base.getFullYear(), base.getMonth(), base.getDate(), 0, bedMin + offsetFromBedMin);
}

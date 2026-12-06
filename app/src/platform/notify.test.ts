import { describe, expect, it } from 'vitest';
import { data, night, profile } from '../engine/fixtures.test-helpers';
import { defaultState } from '../engine/protocol';
import { ringingAlarm, toSchedule, upcoming } from './notify';

// Friday 2026-01-02, 23:30. Tonight's morning is Saturday 2026-01-03 (a sleep-in day).
const FRI_NIGHT = new Date(2026, 0, 2, 23, 30);
const alarms = (list: ReturnType<typeof upcoming>) => list.filter((x) => x.alarm);

describe('native alarm planning', () => {
  it('schedules the alarm plus two repeat nags for a wake-up night', () => {
    const a = alarms(upcoming(data(), FRI_NIGHT)).filter((x) => x.at < new Date(2026, 0, 3, 12));
    expect(a).toHaveLength(3);
    expect(a[1].at.getTime() - a[0].at.getTime()).toBe(3 * 60_000);
    expect(new Set(a.map((x) => x.id)).size).toBe(3);
  });

  it('still schedules the alarm for the night in progress after midnight', () => {
    const a = alarms(upcoming(data(), new Date(2026, 0, 3, 1, 0)));
    expect(a[0].at.getDate()).toBe(3);
    expect(a[0].at.getHours()).toBeLessThan(7);
  });

  it('uses the real lights-out alarm from Night mode', () => {
    const real = new Date(2026, 0, 3, 5, 12).getTime();
    const a = alarms(upcoming(data(), FRI_NIGHT, { night: '2026-01-03', stage: 'sleeping', wbtb: true, alarmAt: real }));
    expect(a[0].at.getTime()).toBe(real);
  });

  it('cancels the nags once the alarm was handled or skipped', () => {
    const now = new Date(2026, 0, 3, 5, 13);
    const handled = upcoming(data(), now, { night: '2026-01-03', stage: 'capture', wbtb: true, alarmAt: now.getTime() - 60_000 });
    expect(alarms(handled).filter((x) => x.at.getDate() === 3)).toHaveLength(0);
    const skipped = upcoming(data({ nights: [night('2026-01-03', { wbtbDone: false, skippedReason: 'ill' })] }), FRI_NIGHT);
    expect(alarms(skipped).filter((x) => x.at.getDate() === 3)).toHaveLength(0);
  });

  it('never schedules alarms on consecutive nights', () => {
    const dates = alarms(upcoming(data(), FRI_NIGHT)).map((x) => x.at.getDate());
    const nights = [...new Set(dates)].sort((a, b) => a - b);
    for (let k = 1; k < nights.length; k++) expect(nights[k] - nights[k - 1]).toBeGreaterThan(1);
  });

  it('keeps the repeats after the first alarm has gone off', () => {
    const real = new Date(2026, 0, 3, 5, 0).getTime();
    const o = { night: '2026-01-03', stage: 'sleeping', wbtb: true, alarmAt: real };
    const a = alarms(upcoming(data(), new Date(real + 60_000), o)).filter((x) => x.at.getDate() === 3);
    expect(a.map((x) => x.repeat)).toEqual([1, 2]);
  });
});

describe('ringing alarm (opening the app lands on the alarm screen)', () => {
  const real = new Date(2026, 0, 3, 5, 0).getTime();
  const o = (stage: string) => ({ night: '2026-01-03', stage, wbtb: true, alarmAt: real });
  it('is due from the alarm time for a while', () => {
    expect(ringingAlarm(data(), new Date(real - 60_000), o('sleeping'))).toBeNull();
    expect(ringingAlarm(data(), new Date(real + 5 * 60_000), o('sleeping'))?.getTime()).toBe(real);
    expect(ringingAlarm(data(), new Date(real + 31 * 60_000), o('sleeping'))).toBeNull();
  });
  it('is not due once dealt with', () => {
    expect(ringingAlarm(data(), new Date(real + 60_000), o('capture'))).toBeNull();
    const skipped = data({ nights: [night('2026-01-03', { wbtbDone: false, skippedReason: 'ill' })] });
    expect(ringingAlarm(skipped, new Date(real + 60_000))).toBeNull();
  });
  it('uses the planned alarm when Night mode was never started', () => {
    const planned = alarms(upcoming(data(), FRI_NIGHT))[0].at;
    expect(ringingAlarm(data(), new Date(planned.getTime() + 60_000))?.getTime()).toBe(planned.getTime());
    expect(ringingAlarm(data(), new Date(planned.getTime() + 60_000), { night: '2026-01-03', stage: 'evening', wbtb: true, alarmAt: null })?.getTime()).toBe(planned.getTime());
  });
});

describe('native alarm clocks vs notification fallback', () => {
  const all = upcoming(data(), FRI_NIGHT);
  const n = all.filter((x) => x.alarm).length;
  it('drops notification alarms only when every alarm clock was set', () => {
    expect(n).toBeGreaterThan(0);
    expect(toSchedule(all, n).some((x) => x.alarm)).toBe(false);
    expect(toSchedule(all, n).length).toBe(all.length - n);
  });
  it('keeps them as the fallback when some or none were set, or off Android', () => {
    expect(toSchedule(all, n - 1)).toEqual(all);
    expect(toSchedule(all, 0)).toEqual(all);
    expect(toSchedule(all, -1)).toEqual(all);
  });
});

describe('morning nap alarm', () => {
  it('schedules the nap alarm with repeats while napping, and nothing otherwise', () => {
    const now = new Date(2026, 0, 3, 9, 0);
    const at = new Date(2026, 0, 3, 10, 30).getTime();
    const nap = { date: '2026-01-03', stage: 'napping' as const, upStartedAt: now.getTime() - 3600_000, napAlarmAt: at };
    const a = alarms(upcoming(data(), now, null, nap)).filter((x) => x.id >= 4900);
    expect(a.map((x) => x.at.getTime())).toEqual([at, at + 3 * 60_000, at + 6 * 60_000]);
    expect(a.every((x) => x.url === '#/nap')).toBe(true);
    expect(alarms(upcoming(data(), now, null, { ...nap, stage: 'up' })).filter((x) => x.id >= 4900)).toHaveLength(0);
  });
});

describe('reminders and the safety pause', () => {
  const reminders = (list: ReturnType<typeof upcoming>) => list.filter((x) => !x.alarm);
  const paused = (until: 'indefinite' | string) => ({ ...defaultState('2026-01-01'), phase: 'induction' as const, pausedUntil: until });

  it('sends no reminders, prompts or alarms while paused', () => {
    expect(upcoming(data({ state: paused('indefinite') }), FRI_NIGHT)).toHaveLength(0);
  });

  it('resumes the day after a timed pause ends', () => {
    const list = upcoming(data({ state: paused('2026-01-03') }), FRI_NIGHT);
    expect(reminders(list).every((x) => x.at.getDate() >= 4)).toBe(true);
    expect(reminders(list).length).toBeGreaterThan(0);
  });

  it('keeps the "Am I dreaming?" prompts away from people with a dissociation or psychosis flag', () => {
    const flagged = data({ profile: profile({ safety: { flags: ['dissociation'], overridden: false } }) });
    expect(upcoming(flagged, FRI_NIGHT).some((x) => x.title === 'Am I dreaming?')).toBe(false);
    expect(upcoming(data(), FRI_NIGHT).some((x) => x.title === 'Am I dreaming?')).toBe(true);
  });

  it('keeps every prompt inside the window the user chose, even when the window is short', () => {
    const tight = data({ profile: profile({ rc: { start: '12:00', end: '13:00', perDay: 6 } }) });
    const prompts = upcoming(tight, FRI_NIGHT).filter((x) => x.title === 'Am I dreaming?');
    expect(prompts.length).toBeGreaterThan(0);
    for (const p of prompts) {
      const mins = p.at.getHours() * 60 + p.at.getMinutes();
      expect(mins).toBeGreaterThanOrEqual(12 * 60);
      expect(mins).toBeLessThanOrEqual(13 * 60);
    }
  });
});

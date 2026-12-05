import { describe, expect, it } from 'vitest';
import { data, night } from '../engine/fixtures.test-helpers';
import { upcoming } from './notify';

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
});

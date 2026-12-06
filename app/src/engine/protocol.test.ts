import { describe, expect, it } from 'vitest';
import type { Data, Dream, Morning, NightLog } from '../types';
import {
  backupDue, napOffered, recallDipped, recallStuck, reviewDue, untaggedThisWeek, weekSummary, remCueTimes, nextCueVolume,
  nextSeedPrompt, seedStats, seedSuggestions, onsetAssistEffect, cuePairingsThisWeek, quietStretch, tagSuggestions, STARTER_THEMES,
  chainLength, chooseTechnique, defaultState, distressSignal, dreamsigns, evaluatePhase, experimentResult,
  defaultProfile, realityChecksAllowed, nextLesson, LESSON_ORDER,
  alarmFromStart, daysSinceCapture, initialPhase, isShortOffset, lapsed, longWakeDeadline, milestones, nextWakeMinutes, planNight, recallReady, safetyCheckConcern, shouldThrottle, wbtbOffset,
} from './protocol';
import { addDays, clockOf, nightTimeToDate, sleepWindow, tonightKey, weekday } from './time';

import { data, dream, night, profile } from './fixtures.test-helpers';

// 2026-01-03 is a Saturday, 2026-01-05 a Monday.
const SAT = '2026-01-03';
const MON = '2026-01-05';

describe('time helpers', () => {
  it('handles sleep windows across midnight', () => {
    expect(sleepWindow('23:00', '07:30')).toBe(510);
    expect(sleepWindow('01:00', '09:00')).toBe(480);
  });
  it('keys the coming night by the next morning after 15:00', () => {
    expect(tonightKey(new Date(2026, 0, 5, 21, 0))).toBe('2026-01-06');
    expect(tonightKey(new Date(2026, 0, 5, 4, 0))).toBe('2026-01-05');
    // After the usual wake time, the card is about the coming night.
    expect(tonightKey(new Date(2026, 0, 5, 7, 30), '07:00')).toBe('2026-01-06');
    expect(tonightKey(new Date(2026, 0, 5, 6, 30), '07:00')).toBe('2026-01-05');
  });
  it('turns a night offset into a real date', () => {
    const d = nightTimeToDate('2026-01-06', '23:00', 375);
    expect(d.getDate()).toBe(6);
    expect(clockOf(d.getHours() * 60 + d.getMinutes())).toBe('05:15');
    const late = nightTimeToDate('2026-01-06', '00:30', 60);
    expect(late.getDate()).toBe(6);
    expect(late.getHours()).toBe(1);
  });
  it('knows weekdays', () => {
    expect(weekday(SAT)).toBe(6);
    expect(weekday(MON)).toBe(1);
  });
});

describe('WBTB alarm timing (04-sleep-timing)', () => {
  it('uses 6 h after sleep onset when the night is long enough', () => {
    expect(wbtbOffset(profile(), 20)).toBe(15 + 360);
  });
  it('falls back to 4.5 h when 6 h leaves too little sleep afterwards', () => {
    expect(wbtbOffset(profile({ waketime: '06:30' }), 30)).toBe(15 + 270);
  });
  it('refuses nights under 6 h', () => {
    expect(wbtbOffset(profile({ waketime: '04:30' }), 20)).toBeNull();
  });
});

describe('night planning', () => {
  it('never wakes the user during the recall foundation phase', () => {
    const d = data({ state: { ...defaultState('2026-01-01') } });
    expect(planNight(d, SAT).wbtb).toBe(false);
  });

  it('plans a wake-up before a sleep-in morning', () => {
    const p = planNight(data(), SAT);
    expect(p.wbtb).toBe(true);
    expect(p.alarmOffsetMin).toBe(375);
  });

  it('never plans two nights in a row (Finan et al. 2015)', () => {
    const d = data({ nights: [night(SAT)] });
    const sun = addDays(SAT, 1);
    expect(planNight(d, sun).wbtb).toBe(false);
    expect(planNight(d, sun).reason).toMatch(/two nights in a row/);
  });

  it('respects the weekly quota', () => {
    const d = data({ profile: profile({ wbtbPerWeek: 2, sleepInDays: [0, 1, 2, 3, 4, 5, 6] }),
      nights: [night('2026-01-01'), night('2026-01-03')] });
    expect(planNight(d, '2026-01-05').wbtb).toBe(false);
    expect(planNight(d, '2026-01-08').wbtb).toBe(true); // 01-01 has left the 7-day window
  });

  it('spreads wake-ups across weekdays when there are no sleep-in days', () => {
    const d = data({ profile: profile({ sleepInDays: [] }) });
    let current = d;
    const planned: string[] = [];
    for (let i = 0; i < 14; i++) {
      const day = addDays(MON, i);
      if (planNight(current, day).wbtb) {
        planned.push(day);
        current = { ...current, nights: [...current.nights, night(day)] };
      }
    }
    // ~3 per week, never consecutive
    expect(planned.length).toBeGreaterThanOrEqual(5);
    expect(planned.length).toBeLessThanOrEqual(7);
    for (let i = 1; i < planned.length; i++) expect(addDays(planned[i - 1], 1)).not.toBe(planned[i]);
  });

  it('skips when the user is on the gentle track', () => {
    const d = data({ profile: profile({ safety: { flags: ['bipolar'], overridden: false } }) });
    expect(planNight(d, SAT).wbtb).toBe(false);
  });

  it('skips when paused, skipped, or the night is too short', () => {
    expect(planNight(data({ state: { ...data().state, pausedUntil: 'indefinite', pauseReason: 'Holiday' } }), SAT).reason).toBe('Holiday');
    expect(planNight(data({ state: { ...data().state, skipNights: [SAT] } }), SAT).wbtb).toBe(false);
    expect(planNight(data({ profile: profile({ waketime: '04:00' }) }), SAT).wbtb).toBe(false);
  });

  it('pauses after repeated nightmares or sleep paralysis', () => {
    const d = data({ dreams: [dream('2026-01-01', { markers: ['nightmare'] }), dream('2026-01-02', { markers: ['sleep-paralysis'] })] });
    expect(distressSignal(d.dreams, '2026-01-02')).toBe(true);
    expect(planNight(d, SAT).wbtb).toBe(false);
  });

  it('limits to one wake-up a week while throttled', () => {
    const d = data({ state: { ...data().state, throttleUntil: '2026-01-10' }, nights: [night('2026-01-01')] });
    expect(planNight(d, SAT).wbtb).toBe(false);
  });
});

describe('phases', () => {
  it('lets experienced recallers skip the foundation', () => {
    expect(initialPhase(profile({ priorLucid: 'monthly', baselineRecallPerWeek: 4 }))).toBe('induction');
    expect(initialPhase(profile())).toBe('foundation');
  });

  it('moves to induction after two weeks of 3+ dreams', () => {
    const dreams = ['01-02', '01-04', '01-06', '01-09', '01-11', '01-13'].map((d) => dream(`2026-${d}`));
    expect(recallReady(dreams, 1, '2026-01-14')).toBe(true);
    const d = data({ dreams, state: defaultState('2026-01-01') });
    expect(evaluatePhase(d, '2026-01-14')).toBe('induction');
    expect(evaluatePhase(d, '2026-01-05')).toBe('foundation');
  });

  it('moves to optimise after enough wake-up nights', () => {
    const nights = Array.from({ length: 10 }, (_, i) => night(addDays('2026-01-02', i * 2)));
    expect(evaluatePhase(data({ nights }), '2026-02-01')).toBe('optimise');
  });
});

describe('techniques and experiments', () => {
  it('starts with SSILD and then alternates', () => {
    expect(chooseTechnique(data(), SAT)).toBe('ssild');
    const d = data({ nights: [night('2026-01-01'), night('2026-01-03')] });
    expect(chooseTechnique(d, '2026-01-06')).toBe('mild');
  });

  it('honours a fixed preference', () => {
    expect(chooseTechnique(data({ profile: profile({ techniquePref: 'mild' }) }), SAT)).toBe('mild');
  });

  it('declares a winner only with enough data and a real difference', () => {
    const nights: NightLog[] = [];
    const dreams: Dream[] = [];
    for (let i = 0; i < 12; i++) {
      const date = addDays('2026-01-01', i * 2);
      const t = i % 2 ? 'mild' : 'ssild';
      nights.push(night(date, { technique: t }));
      if (t === 'mild' && i < 9) dreams.push(dream(date, { lucidity: 2 }));
    }
    const r = experimentResult({ nights, dreams });
    expect(r.winner).toBe('mild');
    expect(experimentResult({ nights: nights.slice(0, 6), dreams }).winner).toBeNull();
  });
});

describe('adaptive wake period', () => {
  it('shortens the wake period if the user lies awake', () => {
    const nights = ['01', '03', '05'].map((d) => night(`2026-01-${d}`, { fellAsleepMin: 35 }));
    expect(nextWakeMinutes(30, nights, [])).toBe(20);
    expect(nextWakeMinutes(10, nights, [])).toBe(10);
  });
  it('lengthens it if they fall asleep instantly without lucidity', () => {
    const nights = ['01', '03', '05', '07'].map((d) => night(`2026-01-${d}`, { fellAsleepMin: 5 }));
    expect(nextWakeMinutes(20, nights, [])).toBe(30);
    expect(nextWakeMinutes(20, nights, [dream('2026-01-07', { lucidity: 1 })])).toBe(20);
  });
});

describe('habit chain (never miss twice)', () => {
  it('survives a single missed day but not two', () => {
    const days = new Set(['2026-01-01', '2026-01-02', '2026-01-04', '2026-01-05']);
    expect(chainLength(days, '2026-01-05')).toBe(4);
    const broken = new Set(['2026-01-01', '2026-01-04', '2026-01-05']);
    expect(chainLength(broken, '2026-01-05')).toBe(2);
  });
  it('does not penalise today before it is over', () => {
    expect(chainLength(new Set(['2026-01-04']), '2026-01-05')).toBe(1);
  });
});

describe('safety', () => {
  const m = (date: string, mood: number, energy = 4): Morning => ({ date, noRecall: false, sleepQuality: 4, energy, mood });
  it('throttles when mood drops well below baseline', () => {
    const base = Array.from({ length: 7 }, (_, i) => m(addDays('2026-01-01', i), 4));
    const low = [m('2026-01-08', 2), m('2026-01-09', 2), m('2026-01-10', 2)];
    expect(shouldThrottle([...base, ...low], '2026-01-10')).toBe(true);
    expect(shouldThrottle([...base, m('2026-01-08', 4), m('2026-01-09', 4), m('2026-01-10', 4)], '2026-01-10')).toBe(false);
  });
  it('flags concerning check-in answers', () => {
    expect(safetyCheckConcern([3, 0, 0, 0, 0])).toBe(true);
    expect(safetyCheckConcern([2, 2, 2, 2, 2])).toBe(true);
    expect(safetyCheckConcern([1, 1, 0, 2, 1])).toBe(false);
  });
});

describe('dreamsigns and milestones', () => {
  it('finds recurring tags', () => {
    const ds = [dream('2026-01-01', { tags: ['School', 'flying'] }), dream('2026-01-02', { tags: ['school'] })];
    expect(dreamsigns(ds)).toEqual([{ tag: 'school', count: 2 }]);
  });
  it('tracks milestones', () => {
    const ms = milestones(data({ dreams: [dream('2026-01-01', { lucidity: 1 })] }));
    expect(ms.find((x) => x.id === 'first-lucid')?.done).toBe(true);
    expect(ms.find((x) => x.id === 'stable-lucid')?.done).toBe(false);
  });
});

describe('alarm from actual lights-out', () => {
  it('times the alarm from when the user really went to bed', () => {
    const a = alarmFromStart(profile(), new Date(2026, 0, 5, 22, 30), 20)!;
    expect(a.getHours() * 60 + a.getMinutes()).toBe(4 * 60 + 45); // 22:30 + 15 + 360
    const b = alarmFromStart(profile(), new Date(2026, 0, 5, 23, 40), 20)!;
    expect(b.getHours() * 60 + b.getMinutes()).toBe(4 * 60 + 25); // 6 h would leave < 90 min before 07:30
  });
  it('drops to 4.5 h or gives up when bedtime is late', () => {
    const a = alarmFromStart(profile(), new Date(2026, 0, 6, 0, 45), 20)!;
    expect(a.getHours() * 60 + a.getMinutes()).toBe(5 * 60 + 30); // 00:45 + 15 + 270
    expect(alarmFromStart(profile(), new Date(2026, 0, 6, 2, 0), 20)).toBeNull();
  });
});

describe('lapse re-entry (03-dream-recall, 09-behaviour-change)', () => {
  const morningLog = (date: string): Morning => ({ date, noRecall: true, sleepQuality: 0, energy: 0, mood: 0 });

  it('does not treat a new user with no history as lapsed', () => {
    expect(lapsed(data(), SAT)).toBe(false);
    expect(planNight(data(), SAT).wbtb).toBe(true);
  });

  it('holds wake-ups after several days without a logged morning, until one is logged', () => {
    const away = data({ mornings: [morningLog(addDays(SAT, -6))] });
    expect(lapsed(away, SAT)).toBe(true);
    expect(planNight(away, SAT).wbtb).toBe(false);
    expect(planNight(away, SAT).reason).toMatch(/Welcome back/);
    const back = data({ mornings: [morningLog(addDays(SAT, -6)), morningLog(addDays(SAT, -1))] });
    expect(planNight(back, SAT).wbtb).toBe(true);
  });

  it('counts the days since the last capture', () => {
    expect(daysSinceCapture(data(), SAT)).toBeNull();
    expect(daysSinceCapture(data({ dreams: [dream(addDays(SAT, -4))] }), SAT)).toBe(4);
  });
});

describe('6 h wake-up deadline (Erlacher et al. 2022)', () => {
  it('gives the latest lights-out that still allows the 6 h option', () => {
    // waketime 07:30, onset 15 + offset 360 + wake 20 + 90 after = 485 min before 07:30 = 23:25
    const d = longWakeDeadline(profile(), SAT, 20);
    expect([d.getDate(), d.getHours(), d.getMinutes()]).toEqual([2, 23, 25]);
  });

  it('flags the 4.5 h fallback', () => {
    const p = profile();
    const start = new Date(2026, 0, 2, 23, 40);
    const alarm = alarmFromStart(p, start, 20)!;
    expect(isShortOffset(p, start, alarm)).toBe(true);
    const early = new Date(2026, 0, 2, 23, 25);
    expect(isShortOffset(p, early, alarmFromStart(p, early, 20)!)).toBe(false);
  });
});

describe('backup reminder', () => {
  const five = ['2026-02-01', '2026-02-02', '2026-02-03', '2026-02-04', '2026-02-05'].map((d) => dream(d));
  it('waits until there are 5 dreams worth losing', () => {
    expect(backupDue(data({ dreams: five.slice(0, 4) }), '2026-02-10')).toBe(false);
    expect(backupDue(data({ dreams: five }), '2026-02-10')).toBe(true);
  });
  it('asks again 30 days after the last backup', () => {
    const d = (lastBackup: string) => data({ dreams: five, state: { ...data().state, lastBackup } });
    expect(backupDue(d('2026-02-01'), '2026-03-02')).toBe(false);
    expect(backupDue(d('2026-02-01'), '2026-03-03')).toBe(true);
  });
  it('respects "Not now" for a week', () => {
    const d = data({ dreams: five, state: { ...data().state, backupSnoozedUntil: '2026-02-17' } });
    expect(backupDue(d, '2026-02-16')).toBe(false);
    expect(backupDue(d, '2026-02-17')).toBe(true);
  });
});

describe('low-recall offer', () => {
  const today = '2026-02-01';
  const mornings = (n: number) => Array.from({ length: n }, (_, i) => ({ date: addDays(today, -i), noRecall: true, sleepQuality: 3, energy: 3, mood: 3 }));
  const base = (over: Partial<Data['state']> = {}, logged = 10) =>
    data({ state: { ...data().state, phase: 'foundation', phaseSince: '2026-01-05', ...over }, mornings: mornings(logged) });
  it('offers after 3 weeks of steady logging with low recall', () => {
    expect(recallStuck(base(), today)).toBe(true);
  });
  it('waits for 3 weeks, steady logging, and respects "Not now"', () => {
    expect(recallStuck(base({ phaseSince: '2026-01-20' }), today)).toBe(false);
    expect(recallStuck(base({}, 5), today)).toBe(false);
    expect(recallStuck(base({ recallOfferSnoozedUntil: '2026-02-10' }), today)).toBe(false);
  });
  it('is never offered on the gentle track', () => {
    const d = base();
    d.profile!.safety = { ...d.profile!.safety, flags: ['insomnia'], overridden: false };
    expect(recallStuck(d, today)).toBe(false);
  });
});

describe('weekly review', () => {
  const today = '2026-02-10';
  const dreams = [dream('2026-02-02'), dream('2026-02-05'), dream('2026-02-09'), dream('2026-02-09', { tags: ['school'] })];
  it('collects untagged dreams from the past 7 days', () => {
    expect(untaggedThisWeek(dreams, today).map((d) => d.date)).toEqual(['2026-02-05', '2026-02-09']);
  });
  it('is due weekly once there are 2+ untagged dreams', () => {
    expect(reviewDue(data({ dreams }), today)).toBe(true);
    expect(reviewDue(data({ dreams: dreams.slice(2) }), today)).toBe(false);
    expect(reviewDue(data({ dreams, state: { ...data().state, lastReview: '2026-02-05' } }), today)).toBe(false);
    expect(reviewDue(data({ dreams, state: { ...data().state, lastReview: '2026-02-03' } }), today)).toBe(true);
  });
});

describe('recall dip (adaptive rule: return emphasis to Phase 1)', () => {
  const today = '2026-03-01';
  const st = (over: Partial<Data['state']> = {}) => ({ ...data().state, phase: 'induction' as const, phaseSince: '2026-01-15', ...over });
  const daily = (n: number, end: string) => Array.from({ length: n }, (_, i) => dream(addDays(end, -i)));
  it('fires after two weeks below the recall target', () => {
    expect(recallDipped(data({ state: st(), dreams: [...daily(2, today), ...daily(2, '2026-02-22')] }), today)).toBe(true);
  });
  it('not if either week reached the target, in Phase 1, early in Phase 2, or snoozed', () => {
    expect(recallDipped(data({ state: st(), dreams: [...daily(3, today), ...daily(1, '2026-02-22')] }), today)).toBe(false);
    expect(recallDipped(data({ state: st({ phase: 'foundation' }) }), today)).toBe(false);
    expect(recallDipped(data({ state: st({ phaseSince: '2026-02-20' }) }), today)).toBe(false);
    expect(recallDipped(data({ state: st({ recallDipSnoozedUntil: '2026-03-10' }) }), today)).toBe(false);
  });
});

describe('morning nap offer', () => {
  // Saturday 2026-01-03; the fixture profile can sleep in on Saturdays.
  const sat = (h: number) => new Date(2026, 0, 3, h, 0);
  const on = (over: Partial<Data> = {}) => { const d = data(over); d.profile!.morningNaps = true; return d; };
  it('is opt-in and only on sleep-in mornings', () => {
    expect(napOffered(data(), sat(9))).toBe(false);
    expect(on().profile!.sleepInDays).toContain(6);
    expect(napOffered(on(), sat(9))).toBe(true);
    expect(napOffered(on(), sat(12))).toBe(false);
    expect(napOffered(on(), sat(5))).toBe(false);
    expect(napOffered(on(), new Date(2026, 0, 5, 9, 0))).toBe(false); // Monday
  });
  it('not after a wake-up night, in Phase 1, or on the gentle track', () => {
    expect(napOffered(on({ nights: [night('2026-01-03')] }), sat(9))).toBe(false);
    const f = on(); f.state.phase = 'foundation';
    expect(napOffered(f, sat(9))).toBe(false);
    const g = on(); g.profile!.safety = { flags: ['insomnia'], overridden: false };
    expect(napOffered(g, sat(9))).toBe(false);
  });
});

describe('buddy summary (09-behaviour-change)', () => {
  const today = '2026-03-10';
  it('counts only the last 7 days and names wake-up nights', () => {
    const d = data({
      dreams: [dream('2026-03-10', { lucidity: 2 }), dream('2026-03-09'), dream('2026-03-03')],
      nights: [night('2026-03-09'), night('2026-03-01')],
    });
    expect(weekSummary(d, today)).toBe(
      'Lucid Learning Lab — my week: 2/7 mornings logged, 2 dreams recalled, 1 wake-up night, 1 lucid. Keep me honest!',
    );
  });
  it('leaves out wake-ups when there were none', () => {
    expect(weekSummary(data({ dreams: [dream('2026-03-10')] }), today)).toBe(
      'Lucid Learning Lab — my week: 1/7 mornings logged, 1 dream recalled, 0 lucid. Keep me honest!',
    );
  });
});

describe('sound cues (05-cue-technology)', () => {
  const hm = (d: Date) => `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  it('cues twice in each of the last two late cycles before waking', () => {
    // Lights out 23:00, asleep ~23:15, wake 07:30: cycles end 00:45, 02:15, 03:45, 05:15, 06:45.
    const times = remCueTimes(profile(), new Date(2026, 0, 2, 23, 0)).map(hm);
    expect(times).toEqual(['05:00', '05:01', '06:30', '06:31']);
  });
  it('plays none on a night too short for a late cycle', () => {
    expect(remCueTimes(profile(), new Date(2026, 0, 3, 3, 0))).toEqual([]);
  });
  it('lowers the volume only when a cue woke the sleeper, never below the floor', () => {
    expect(nextCueVolume(0.3, false)).toBe(0.3);
    expect(nextCueVolume(0.3, true)).toBe(0.21);
    expect(nextCueVolume(0.06, true)).toBe(0.05);
  });
  const cueOn = profile({ cue: { enabled: true, volume: 0.3 } });
  it('runs cues on recall-phase nights and on rest nights', () => {
    const foundation = data({ profile: cueOn, state: { ...defaultState('2026-01-01') } });
    expect(planNight(foundation, SAT)).toMatchObject({ wbtb: false, cue: true });
  });
  it('keeps cues off after a wake-up night and on the gentle track', () => {
    expect(planNight(data({ profile: cueOn, nights: [night(SAT)] }), addDays(SAT, 1)).cue).toBe(false);
    const gentle = profile({ cue: { enabled: true, volume: 0.3 }, safety: { flags: ['insomnia'], overridden: false } });
    expect(planNight(data({ profile: gentle }), SAT).cue).toBe(false);
  });
  it('stays off unless the user turns cues on', () => {
    expect(planNight(data({ state: { ...defaultState('2026-01-01') } }), SAT).cue).toBe(false);
  });
});

describe('cross-field techniques (research/12)', () => {
  it('plays sleep-onset seed prompts at 3, 6, 10 and 15 minutes, then stays silent', () => {
    let played = 0;
    const heard: number[] = [];
    for (let m = 0; m <= 30; m++) {
      const r = nextSeedPrompt(m, played);
      if (r.play) heard.push(m);
      played = r.played;
    }
    expect(heard).toEqual([3, 6, 10, 15]);
    expect(played).toBe(4);
  });
  it('skips a prompt the phone slept through instead of playing it late', () => {
    expect(nextSeedPrompt(9, 0)).toEqual({ play: false, played: 2 }); // 3 and 6 missed; 6 is 3 min stale
    expect(nextSeedPrompt(10, 2)).toEqual({ play: true, played: 3 });
    expect(nextSeedPrompt(40, 3)).toEqual({ play: false, played: 4 });
  });
  it('suggests the user\'s own dreamsigns as seeds', () => {
    const d = [dream('2026-03-01', { tags: ['school', 'flying'] }), dream('2026-03-02', { tags: ['school'] })];
    expect(seedSuggestions(d)[0]).toBe('school');
  });
  it('counts only answered seed nights', () => {
    const n = [
      night('2026-03-01', { seed: 'tree', seedAppeared: true }),
      night('2026-03-02', { seed: 'tree', seedAppeared: false }),
      night('2026-03-03', { seed: 'tree', seedAppeared: null }),
      night('2026-03-04', { seed: null, seedAppeared: true }),
    ];
    expect(seedStats(n)).toEqual({ nights: 2, appeared: 1, rate: 0.5 });
    expect(seedStats([])).toEqual({ nights: 0, appeared: 0, rate: 0 });
  });
  it('compares sleep onset with and without the breathing aid only once there is enough of each', () => {
    const mk = (i: number, assist: boolean, onset: number) => night(`2026-03-${String(i).padStart(2, '0')}`, { onsetAssist: assist, fellAsleepMin: onset });
    expect(onsetAssistEffect([mk(1, true, 10), mk(2, false, 20)])).toBeNull();
    const nights = [mk(1, true, 10), mk(2, true, 14), mk(3, true, 12), mk(4, false, 25), mk(5, false, 15), mk(6, false, 20)];
    expect(onsetAssistEffect(nights)).toEqual({ withAid: { nights: 3, mean: 12 }, without: { nights: 3, mean: 20 } });
  });
  it('counts cue-paired reality checks in the last 7 days', () => {
    const checks = [
      { at: '2026-03-10T10:00:00Z', prompt: 'a', completed: true, cue: true },
      { at: '2026-03-04T10:00:00Z', prompt: 'a', completed: true, cue: true },
      { at: '2026-03-03T10:00:00Z', prompt: 'a', completed: true, cue: true },
      { at: '2026-03-09T10:00:00Z', prompt: 'a', completed: true },
    ];
    expect(cuePairingsThisWeek(checks, '2026-03-10')).toBe(2);
  });
});

describe('quiet stretch (community "dry spell", research/13)', () => {
  const today = '2026-03-01';
  const st = (over: Partial<Data['state']> = {}) => ({ ...data().state, phase: 'induction' as const, phaseSince: '2026-01-10', ...over });
  const captured = (n: number) => Array.from({ length: n }, (_, i) => dream(addDays(today, -i)));
  const wbtbs = (n: number) => Array.from({ length: n }, (_, i) => night(addDays(today, -2 - i * 3)));
  const steady = () => data({ state: st(), dreams: captured(14), nights: wbtbs(4) });
  it('fires after four weeks of steady practice with no lucid moment', () => {
    expect(quietStretch(steady(), today)).toBe(true);
  });
  it('not when a lucid moment happened in the window', () => {
    const d = steady();
    d.dreams[5] = dream(addDays(today, -5), { lucidity: 1 });
    expect(quietStretch(d, today)).toBe(false);
  });
  it('a lucid moment older than the window does not hide it', () => {
    const d = steady();
    d.dreams.push(dream(addDays(today, -40), { lucidity: 2 }));
    expect(quietStretch(d, today)).toBe(true);
  });
  it('not for people who are not really practising, in Phase 1, early on, paused or snoozed', () => {
    expect(quietStretch(data({ state: st(), dreams: captured(5), nights: wbtbs(4) }), today)).toBe(false);
    expect(quietStretch(data({ state: st(), dreams: captured(14), nights: wbtbs(1) }), today)).toBe(false);
    expect(quietStretch(data({ state: st({ phase: 'foundation' }), dreams: captured(14), nights: wbtbs(4) }), today)).toBe(false);
    expect(quietStretch(data({ state: st({ phaseSince: '2026-02-15' }), dreams: captured(14), nights: wbtbs(4) }), today)).toBe(false);
    expect(quietStretch(data({ state: st({ pausedUntil: 'indefinite' }), dreams: captured(14), nights: wbtbs(4) }), today)).toBe(false);
    expect(quietStretch(data({ state: st({ quietSnoozedUntil: '2026-03-10' }), dreams: captured(14), nights: wbtbs(4) }), today)).toBe(false);
  });
  it('comes back once the snooze has passed', () => {
    expect(quietStretch(data({ state: st({ quietSnoozedUntil: '2026-03-01' }), dreams: captured(14), nights: wbtbs(4) }), today)).toBe(true);
  });
});

describe('starter dream themes', () => {
  it('fill the list for a new user, after their own tags', () => {
    expect(tagSuggestions([], [])).toEqual([...STARTER_THEMES]);
    expect(tagSuggestions(['red door'], ['mum']).slice(0, 2)).toEqual(['red door', 'mum']);
  });
  it('do not duplicate a tag the user already has, and step aside once they have their own', () => {
    expect(tagSuggestions(['falling'], []).filter((t) => t === 'falling').length).toBe(1);
    const own = ['a', 'b', 'c', 'd', 'e', 'f'];
    expect(tagSuggestions(own, [])).toEqual(own);
  });
});


describe('audit fixes: safety gating and defaults', () => {
  it('starts every new profile on the gentlest enforcement level (opt-in, user-authored)', () => {
    expect(defaultProfile().commitment).toBe(1);
  });

  it('holds back reality-check prompts while paused, and for dissociation or psychosis flags unless overridden', () => {
    const today = '2026-02-10';
    const st = (over = {}) => ({ ...defaultState('2026-01-01'), phase: 'induction' as const, ...over });
    expect(realityChecksAllowed(data({ state: st() }), today)).toBe(true);
    expect(realityChecksAllowed(data({ state: st({ pausedUntil: 'indefinite' }) }), today)).toBe(false);
    expect(realityChecksAllowed(data({ state: st({ pausedUntil: '2026-02-12' }) }), today)).toBe(false);
    expect(realityChecksAllowed(data({ state: st({ pausedUntil: '2026-02-09' }) }), today)).toBe(true);
    for (const flag of ['dissociation', 'psychosis']) {
      expect(realityChecksAllowed(data({ state: st(), profile: profile({ safety: { flags: [flag], overridden: false } }) }), today)).toBe(false);
      expect(realityChecksAllowed(data({ state: st(), profile: profile({ safety: { flags: [flag], overridden: true } }) }), today)).toBe(true);
    }
    // Other flags (e.g. epilepsy) change the track, not the daytime prompts.
    expect(realityChecksAllowed(data({ state: st(), profile: profile({ safety: { flags: ['epilepsy'], overridden: false } }) }), today)).toBe(true);
    expect(realityChecksAllowed(data({ profile: null }), today)).toBe(false);
  });

  it('does not offer a morning nap while nightmares or sleep paralysis recur, or after a mood dip', () => {
    const sunday = new Date(2026, 0, 4, 8, 30); // a sleep-in morning, before noon
    const base = { profile: profile({ morningNaps: true }), state: { ...defaultState('2026-01-01'), phase: 'induction' as const } };
    expect(napOffered(data(base), sunday)).toBe(true);
    const bad = [dream('2026-01-02', { markers: ['nightmare'] }), dream('2026-01-03', { markers: ['sleep-paralysis'] })];
    expect(napOffered(data({ ...base, dreams: bad }), sunday)).toBe(false);
    expect(napOffered(data({ ...base, state: { ...base.state, throttleUntil: '2026-01-08' } }), sunday)).toBe(false);
    expect(napOffered(data({ ...base, state: { ...base.state, throttleUntil: '2026-01-03' } }), sunday)).toBe(true);
  });

  it('drops an extra wake-up the user added if their mood or energy has since dipped', () => {
    const morning = '2026-01-06'; // a Tuesday: not a sleep-in morning
    const base = { state: { ...defaultState('2026-01-01'), phase: 'induction' as const, extraNights: [morning] } };
    expect(planNight(data(base), morning).wbtb).toBe(true);
    const throttled = planNight(data({ state: { ...base.state, throttleUntil: '2026-01-10' }, nights: [night('2026-01-01')] }), morning);
    expect(throttled.wbtb).toBe(false);
  });

  it('marks only the "saved for a sleep-in morning" plan as one the user may add a wake-up to', () => {
    const tuesday = '2026-01-06';
    const plan = planNight(data({ state: { ...defaultState('2026-01-01'), phase: 'induction' as const } }), tuesday);
    expect(plan.saved === true).toBe(plan.reason.startsWith('Saving'));
    const foundation = planNight(data({ state: defaultState('2026-01-01') }), tuesday);
    expect(foundation.saved).toBeUndefined();
  });
});

describe('lessons shown on Today', () => {
  it('offers the next unread lesson for the phase, one at a time', () => {
    expect(nextLesson({ phase: 'foundation' })).toBe(LESSON_ORDER.foundation[0]);
    expect(nextLesson({ phase: 'foundation', lessonsRead: [LESSON_ORDER.foundation[0]] })).toBe(LESSON_ORDER.foundation[1]);
    expect(nextLesson({ phase: 'optimise', lessonsRead: LESSON_ORDER.optimise })).toBeNull();
  });
});

/**
 * The Lucid Learning Lab protocol engine.
 *
 * Every rule cites the research file it comes from (../../../research/*.md).
 * Everything here is a pure function of the stored data, so it is easy to test.
 */
import type { AppState, Data, DateKey, Dream, Morning, NightLog, Phase, Profile, Technique } from '../types';
import { addDays, dateKey as dateKeyOf, daysBetween, minutesOf, parseKey, sleepWindow, weekday } from './time';

export const RULES = {
  /** 03-dream-recall: induction is gated on recall. */
  recallTargetPerWeek: 3,
  minFoundationDays: 7,
  /** Still below the recall target after this long: offer wake-ups as a recall tool (research/03). */
  stuckFoundationDays: 21,
  /** Morning nap: time up before the nap (LaBerge et al. 1994: an hour), nap alarm cap, latest start. */
  napUpMinutes: 60,
  napMaxMinutes: 90,
  napLatestHour: 12,
  /** 04-sleep-timing: WBTB 4.5 h or 6 h after sleep onset (cycle aligned). */
  wbtbOffsetsMin: [360, 270],
  /** Leave at least this long between the end of the WBTB wake and the final wake (REM-rich cycles). */
  minSleepAfterWbtbMin: 90,
  /** 04-sleep-timing: never schedule WBTB with less than 6 h planned sleep. */
  minPlannedSleepMin: 360,
  /** 02/04: start the wake period at 20 min, adapt between 10 and 60. */
  wakeStartMin: 20,
  wakeMin: 10,
  wakeMax: 60,
  /** 02: falling asleep within ~10 min predicts success. */
  fastSleepMin: 10,
  slowSleepMin: 20,
  /** 08-safety / Finan 2015: throttle when mood or energy drops. */
  throttleDrop: 1.5,
  throttleDays: 7,
  /** 10-measurement: N-of-1 experiment size per arm. */
  experimentNightsPerArm: 6,
  /** Optimise phase starts after this many WBTB nights in induction. */
  optimiseAfterWbtbNights: 10,
  safetyCheckEveryDays: 30,
  /**
   * 03-dream-recall + 09-behaviour-change: after a lapse (no morning logged in
   * this many days), rebuild recall with a logged morning before the next
   * wake-up. A wake-up only pays off if the dream is remembered and recorded.
   */
  lapseDays: 3,
  /**
   * 05-cue-technology, TLR-lite without REM detection. On nights without a
   * wake-up, cues go where REM is likely: near the end of the late (≥ 4.5 h)
   * ~90-min cycles, in the last two before the wake time. Estimates only
   * (cycles vary between ~70 and ~120 min), so a cue may land outside REM.
   */
  cueCycleMin: 90,
  cueBeforeCycleEndMin: 15,
  cueEarliestAfterOnsetMin: 270,
  cueClearOfWakeMin: 20,
  cueWindows: 2,
  cuesPerWindow: 2,
  /** A cue that wakes you is too loud: lower it by this factor next time (05: intensity calibration). */
  cueWokeFactor: 0.7,
  cueMinVolume: 0.05,
  /**
   * Dream seed prompts (research/12): after the wake-up, a soft prompt at these
   * minutes after going back to bed, i.e. around sleep onset where incubation
   * works (Haar Horowitz 2026, Bellaiche 2024). Sparse and then silent, so it
   * does not delay falling asleep, the strongest success predictor.
   */
  seedPromptMinutes: [3, 6, 10, 15],
  /** A prompt later than this past its time (phone asleep, screen off) is skipped, not played late. */
  seedPromptStaleMin: 2,
  /** Compare onset times with and without the breathing aid once there are this many nights of each. */
  assistMinNights: 3,
  /**
   * Quiet stretch ("dry spell", research/13): engaged practice (captures on at
   * least quietMinCaptureDays of the last quietWindowDays days, and at least
   * quietMinWbtb wake-ups) with no lucid moment in that window. Shown at most
   * once per quietSnoozeDays.
   */
  quietWindowDays: 28,
  quietMinCaptureDays: 12,
  quietMinWbtb: 3,
  quietSnoozeDays: 21,
} as const;

export const defaultState = (today: DateKey): AppState => ({
  phase: 'foundation',
  phaseSince: today,
  wakeMinutes: RULES.wakeStartMin,
  throttleUntil: null,
  pausedUntil: null,
  pauseReason: null,
  skipNights: [],
  extraNights: [],
  lastSafetyCheck: today,
  lastBackup: null,
});

/**
 * The profile a new user starts with. Enforcement starts at level 1 (Gentle):
 * stricter levels are opt-in and user-authored (CLAUDE.md guardrail; research/09).
 */
export const defaultProfile = (now: Date = new Date()): Profile => ({
  createdAt: now.toISOString(),
  bedtime: '23:00',
  waketime: '07:00',
  sleepOnsetMin: 15,
  sleepInDays: [0, 6],
  baselineRecallPerWeek: 1,
  priorLucid: 'never',
  safety: { flags: [], overridden: false },
  plans: {
    morning: 'When I wake up, I will keep still, replay my dream, then record it before I check anything else.',
    evening: 'When I get into bed, I will open the app, set my intention, and put my phone in the same spot.',
    alarm: 'When the wake-up alarm goes, I will sit up, turn on a dim light and open the journal.',
  },
  commitment: 1,
  wbtbPerWeek: 3,
  rc: { start: '09:00', end: '21:00', perDay: 4 },
  techniquePref: 'auto',
  cue: { enabled: false, volume: 0.3 },
  voiceURI: null,
  treat: '',
  buddy: '',
});

// ---------------------------------------------------------------- recall ---

/** Number of distinct dreams recorded in the 7 days ending on `end`. */
export function dreamsInWeek(dreams: Dream[], end: DateKey): number {
  const start = addDays(end, -6);
  return dreams.filter((d) => d.date >= start && d.date <= end).length;
}

/** Days on which the user did the morning capture (a dream or "no recall"). */
export function captureDays(data: Pick<Data, 'dreams' | 'mornings'>): Set<DateKey> {
  const s = new Set<DateKey>();
  data.dreams.forEach((d) => s.add(d.date));
  data.mornings.forEach((m) => s.add(m.date));
  return s;
}

/**
 * "Never miss twice" chain: consecutive days with captures, where a single
 * missed day does not break the chain but two missed days in a row do.
 * (09-behaviour-change: Lally 2010 — single misses don't derail habits;
 * Silverman & Barasch 2023 — broken streaks demotivate.)
 */
export function chainLength(days: Set<DateKey>, today: DateKey): number {
  let count = 0;
  let misses = 0;
  // Today doesn't count against the user until it's over.
  let cursor = days.has(today) ? today : addDays(today, -1);
  for (let i = 0; i < 3650; i++) {
    if (days.has(cursor)) {
      count++;
      misses = 0;
    } else {
      misses++;
      if (misses >= 2) break;
    }
    cursor = addDays(cursor, -1);
  }
  return count;
}

export function captureRate(days: Set<DateKey>, today: DateKey, window = 7): number {
  let n = 0;
  for (let i = 0; i < window; i++) if (days.has(addDays(today, -i))) n++;
  return n;
}

// ----------------------------------------------------------------- phase ---

export function initialPhase(profile: Profile): Phase {
  const experienced = ['few', 'monthly', 'weekly'].includes(profile.priorLucid);
  return experienced && profile.baselineRecallPerWeek >= RULES.recallTargetPerWeek ? 'induction' : 'foundation';
}

/** Has recall met the bar to start induction? (03-dream-recall) */
export function recallReady(dreams: Dream[], baseline: number, today: DateKey): boolean {
  const thisWeek = dreamsInWeek(dreams, today);
  const lastWeek = dreamsInWeek(dreams, addDays(today, -7));
  const twoGoodWeeks = thisWeek >= RULES.recallTargetPerWeek && lastWeek >= RULES.recallTargetPerWeek;
  const doubled = baseline > 0 && thisWeek >= Math.max(2, baseline * 2);
  return twoGoodWeeks || doubled;
}

/**
 * Recall is still below target after three weeks of steady practice. Lab
 * awakenings from REM sleep give the highest recall of any sleep stage
 * (research/03), so a late-night wake-up is itself a good dream-catching
 * chance. The app offers, never forces, an early start to Phase 2.
 */
export function recallStuck(data: Pick<Data, 'profile' | 'state' | 'dreams' | 'mornings'>, today: DateKey): boolean {
  const { profile, state } = data;
  if (!profile || state.phase !== 'foundation' || isGentleTrack(profile)) return false;
  if (daysBetween(state.phaseSince, today) < RULES.stuckFoundationDays) return false;
  if (state.recallOfferSnoozedUntil && today < state.recallOfferSnoozedUntil) return false;
  if (recallReady(data.dreams, profile.baselineRecallPerWeek, today)) return false;
  // Only for people who are logging: wake-ups don't fix a lapsed habit.
  const days = captureDays(data);
  let logged = 0;
  for (let i = 0; i < 14; i++) if (days.has(addDays(today, -i))) logged++;
  return logged >= 7;
}

/** Phases only move forward automatically. Returns the phase that should apply today. */
export function evaluatePhase(data: Data, today: DateKey): Phase {
  const { state, profile } = data;
  if (!profile) return state.phase;
  if (state.phase === 'foundation') {
    const longEnough = daysBetween(state.phaseSince, today) >= RULES.minFoundationDays;
    return longEnough && recallReady(data.dreams, profile.baselineRecallPerWeek, today) ? 'induction' : 'foundation';
  }
  if (state.phase === 'induction') {
    const done = data.nights.filter((n) => n.wbtbDone && n.date >= state.phaseSince).length;
    return done >= RULES.optimiseAfterWbtbNights ? 'optimise' : 'induction';
  }
  return state.phase;
}

// ---------------------------------------------------------------- safety ---

export function isGentleTrack(profile: Profile): boolean {
  return profile.safety.flags.length > 0 && !profile.safety.overridden;
}

export function isPaused(state: AppState, today: DateKey): boolean {
  if (!state.pausedUntil) return false;
  return state.pausedUntil === 'indefinite' || today <= state.pausedUntil;
}

/**
 * Health-screen flags for which repeated "Am I dreaming right now?" prompts are
 * held back. Deliberate lucid-dream induction predicted more dissociation over
 * two months in one study (Aviram & Soffer-Dudek 2018, research/08), so people
 * who report frequent unreality or a psychosis-spectrum history do not get the
 * prompts unless they chose the full protocol with a doctor. A precaution (a
 * product judgement), not a tested rule.
 */
export const RC_HOLD_FLAGS = ['dissociation', 'psychosis'];

/** Reality-check prompts (notifications and the Today card): off while paused, and held back for the flags above. */
export function realityChecksAllowed(data: Pick<Data, 'profile' | 'state'>, today: DateKey): boolean {
  const { profile, state } = data;
  if (!profile || isPaused(state, today)) return false;
  return profile.safety.overridden || !profile.safety.flags.some((f) => RC_HOLD_FLAGS.includes(f));
}

function avg(xs: number[]): number {
  return xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : NaN;
}

/**
 * Throttle when mood or energy over the last 3 check-ins falls well below the
 * user's baseline (first 7 check-ins). 08-safety; Finan et al. 2015.
 */
export function shouldThrottle(mornings: Morning[], today: DateKey): boolean {
  const sorted = [...mornings].filter((m) => m.date <= today && m.energy > 0 && m.mood > 0).sort((a, b) => a.date.localeCompare(b.date));
  if (sorted.length < 10) return false;
  const base = sorted.slice(0, 7);
  const recent = sorted.slice(-3);
  if (daysBetween(recent[0].date, today) > 4) return false;
  const drop = (k: 'energy' | 'mood') => avg(base.map((m) => m[k])) - avg(recent.map((m) => m[k]));
  return drop('energy') >= RULES.throttleDrop || drop('mood') >= RULES.throttleDrop;
}

/** Nightmares or sleep paralysis on 2+ of the last 7 days → pause WBTB. (08-safety) */
export function distressSignal(dreams: Dream[], today: DateKey): boolean {
  const start = addDays(today, -6);
  const days = new Set(
    dreams
      .filter((d) => d.date >= start && d.date <= today)
      .filter((d) => d.markers.includes('nightmare') || d.markers.includes('sleep-paralysis'))
      .map((d) => d.date),
  );
  return days.size >= 2;
}

export const SAFETY_QUESTIONS = [
  'Felt that the world around you was unreal, dreamlike or far away',
  'Felt detached from yourself, as if watching yourself from outside',
  'Had trouble telling whether a memory came from a dream or real life',
  'Felt anxious or frightened about sleep or dreams',
  'Slept noticeably worse than usual',
];

/**
 * Not a diagnostic tool. Flags when the user should pause and consider talking
 * to a professional (Aviram & Soffer-Dudek 2018). Answers are 0 (never) to 4 (very often).
 */
export function safetyCheckConcern(answers: number[]): boolean {
  const dissociation = answers.slice(0, 3);
  const total = answers.reduce((a, b) => a + b, 0);
  return dissociation.some((a) => a >= 3) || total >= 10;
}

/** Remind about backups once there's something worth losing, then monthly. */
export function backupDue(data: Pick<Data, 'dreams' | 'state'>, today: DateKey): boolean {
  if (data.dreams.length < 5) return false;
  const snooze = data.state.backupSnoozedUntil;
  if (snooze && today < snooze) return false;
  return !data.state.lastBackup || daysBetween(data.state.lastBackup, today) >= 30;
}

export function safetyCheckDue(state: AppState, today: DateKey): boolean {
  return !state.lastSafetyCheck || daysBetween(state.lastSafetyCheck, today) >= RULES.safetyCheckEveryDays;
}

// ------------------------------------------------------------------ WBTB ---

/**
 * Alarm offset from BEDTIME for the WBTB awakening, aligned to the end of a
 * ~90-min cycle (6 h or 4.5 h after sleep onset), leaving REM-rich sleep after.
 * Returns null if the night is too short. (04-sleep-timing)
 */
export function wbtbOffset(profile: Profile, wakeMinutes: number): number | null {
  const window = sleepWindow(profile.bedtime, profile.waketime);
  if (window < RULES.minPlannedSleepMin) return null;
  for (const afterOnset of RULES.wbtbOffsetsMin) {
    const offset = profile.sleepOnsetMin + afterOnset;
    if (window - offset - wakeMinutes >= RULES.minSleepAfterWbtbMin) return offset;
  }
  return null;
}

export interface NightPlan {
  wbtb: boolean;
  reason: string;
  /** Minutes after bedtime. */
  alarmOffsetMin: number | null;
  wakeMinutes: number;
  technique: Technique;
  cue: boolean;
  /** True only when the wake-up is being kept for a later sleep-in morning, so the user may add one tonight. */
  saved?: boolean;
}

/** WBTB nights completed in the 6 nights before `morning` (tonight would be the 7th). */
function wbtbNightsBefore(nights: NightLog[], morning: DateKey): number {
  const start = addDays(morning, -6);
  return new Set(nights.filter((n) => n.wbtbDone && n.date >= start && n.date < morning).map((n) => n.date)).size;
}

/** How many of the next 6 mornings are sleep-in mornings usable without back-to-back nights. */
function usableSleepIns(profile: Profile, morning: DateKey): number {
  let count = 0;
  let lastTaken = -2;
  for (let i = 1; i <= 6; i++) {
    if (profile.sleepInDays.includes(weekday(addDays(morning, i))) && i - lastTaken >= 2) {
      count++;
      lastTaken = i;
    }
  }
  return count;
}

/**
 * Should the night ending on `morning` include a WBTB awakening?
 * Rules: 2–3 per week, never consecutive (Finan 2015), prefer sleep-in mornings,
 * skip when paused, throttled, flagged or the night is too short.
 */
export function planNight(data: Data, morning: DateKey): NightPlan {
  const { profile, state } = data;
  const technique = chooseTechnique(data, morning);
  const base = { alarmOffsetMin: null, wakeMinutes: state.wakeMinutes, technique, cue: !!profile?.cue.enabled };
  // Sound cues need no wake-up, so they may run on nights without one, but not
  // when sleep needs protecting (gentle track, pause, distress, short or
  // already-interrupted nights): a cue can wake you (research/05).
  const no = (reason: string, cueOk = false): NightPlan => ({ ...base, wbtb: false, cue: cueOk && base.cue, reason });

  if (!profile) return no('Finish setup first.');
  if (isGentleTrack(profile)) return no('Gentle track: no night-time alarms. Focus on recall and techniques at bedtime.');
  if (isPaused(state, morning)) return no(state.pauseReason ?? 'Practice is paused.');
  if (state.phase === 'foundation') return no('Building dream recall first. Wake-ups start once you remember 3+ dreams a week.', true);
  if (state.skipNights.includes(morning)) return no('You chose to skip tonight.', true);
  if (distressSignal(data.dreams, addDays(morning, -1))) {
    return no('Nightmares or sleep paralysis came up twice this week, so night-time wake-ups are paused for now.');
  }

  const offset = wbtbOffset(profile, state.wakeMinutes);
  if (offset === null) return no('Your planned sleep is too short for a safe wake-up. Aim for 7+ hours.');

  const prevDone = data.nights.some((n) => n.date === addDays(morning, -1) && n.wbtbDone);
  if (prevDone) return no('You woke up last night. Never two nights in a row — your mood and sleep need the rest.');

  const yes = (reason: string): NightPlan => ({ ...base, wbtb: true, alarmOffsetMin: offset, reason });
  const throttled = !!state.throttleUntil && morning <= state.throttleUntil;
  // An extra night the user asked for earlier is dropped if their mood or energy has dipped since.
  if (state.extraNights.includes(morning) && !throttled) return yes('You asked for a wake-up tonight.');

  if (lapsed(data, morning)) {
    return no('Welcome back. Log one morning first — wake-ups only pay off once you are remembering dreams again.', true);
  }

  const quota = throttled ? 1 : profile.wbtbPerWeek;
  const used = wbtbNightsBefore(data.nights, morning);
  if (used >= quota) {
    return no(throttled
      ? 'Your energy or mood has dipped, so wake-ups are limited to one a week for now.'
      : `You've done your ${quota} wake-ups this week. Rest tonight.`, true);
  }
  if (profile.sleepInDays.includes(weekday(morning))) return yes('You can sleep in tomorrow — ideal for a wake-up.');

  // Not a sleep-in morning: use it only if upcoming sleep-in mornings can't
  // fill the quota, and keep wake-ups spaced through the week.
  const needed = quota - used;
  const lastDone = data.nights.filter((n) => n.wbtbDone && n.date < morning).map((n) => n.date).sort().pop();
  const spacing = lastDone ? daysBetween(lastDone, morning) : 99;
  if (usableSleepIns(profile, morning) < needed && spacing >= Math.floor(7 / quota)) {
    return yes('Spacing your wake-ups evenly through the week.');
  }
  return { ...no('Saving your wake-up for a morning when you can sleep in.', true), saved: true };
}

/**
 * When to play sound cues on a night without a wake-up, given the lights-out
 * time (see RULES.cue*). Empty when the night is too short for a late cycle.
 */
export function remCueTimes(profile: Profile, lightsOut: Date): Date[] {
  const onset = lightsOut.getTime() + profile.sleepOnsetMin * 60_000;
  const wake = new Date(lightsOut);
  const w = minutesOf(profile.waketime);
  wake.setHours(Math.floor(w / 60), w % 60, 0, 0);
  if (wake.getTime() <= lightsOut.getTime()) wake.setDate(wake.getDate() + 1);
  const latest = wake.getTime() - RULES.cueClearOfWakeMin * 60_000;
  const centres: number[] = [];
  for (let k = 1; ; k++) {
    const t = onset + (k * RULES.cueCycleMin - RULES.cueBeforeCycleEndMin) * 60_000;
    if (t > latest) break;
    if (t - onset >= RULES.cueEarliestAfterOnsetMin * 60_000) centres.push(t);
  }
  return centres.slice(-RULES.cueWindows)
    .flatMap((c) => Array.from({ length: RULES.cuesPerWindow }, (_, j) => new Date(c + j * 60_000)));
}

/** Cue volume after the morning check-in: lower it if a cue woke you. */
export function nextCueVolume(volume: number, woke: boolean): number {
  if (!woke) return volume;
  return Math.max(RULES.cueMinVolume, Math.round(volume * RULES.cueWokeFactor * 100) / 100);
}

/**
 * Which sleep-onset seed prompt to play now. `played` prompts are already done.
 * Returns whether to play one right now, and the new count (prompts that were
 * missed by more than RULES.seedPromptStaleMin are skipped, never played late).
 */
export function nextSeedPrompt(elapsedMin: number, played: number): { play: boolean; played: number } {
  const times = RULES.seedPromptMinutes;
  let k = played;
  let play = false;
  while (k < times.length && elapsedMin >= times[k]) {
    play = elapsedMin - times[k] <= RULES.seedPromptStaleMin;
    k++;
  }
  return { play, played: k };
}

/** Seeds to suggest for tonight: the user's own dreamsigns (MILD triggers), most frequent first. */
export function seedSuggestions(dreams: Dream[], limit = 6): string[] {
  return dreamsigns(dreams, 1).slice(0, limit).map((x) => x.tag);
}

export interface SeedStats { nights: number; appeared: number; rate: number }

/** How often a chosen dream seed showed up in a remembered dream (a measurable early win, research/12). */
export function seedStats(nights: NightLog[]): SeedStats {
  const answered = nights.filter((n) => n.seed && n.seedAppeared !== null && n.seedAppeared !== undefined);
  const appeared = answered.filter((n) => n.seedAppeared).length;
  return { nights: answered.length, appeared, rate: answered.length ? appeared / answered.length : 0 };
}

export interface AssistEffect { withAid: { nights: number; mean: number }; without: { nights: number; mean: number } }

/** Minutes to fall back asleep on wake-up nights, with and without the breathing aid. Null until there is enough of each. */
export function onsetAssistEffect(nights: NightLog[]): AssistEffect | null {
  const rated = nights.filter((n) => n.wbtbDone && n.fellAsleepMin !== null && n.fellAsleepMin !== undefined);
  const stat = (xs: NightLog[]) => ({ nights: xs.length, mean: xs.length ? Math.round(xs.reduce((t, n) => t + (n.fellAsleepMin ?? 0), 0) / xs.length) : 0 });
  const withAid = stat(rated.filter((n) => n.onsetAssist));
  const without = stat(rated.filter((n) => !n.onsetAssist));
  return withAid.nights >= RULES.assistMinNights && without.nights >= RULES.assistMinNights ? { withAid, without } : null;
}

/** Cue-paired reality checks in the last 7 days (spaced daytime practice of the cue association). */
export function cuePairingsThisWeek(checks: Data['checks'], today: DateKey): number {
  const since = addDays(today, -6);
  return checks.filter((c) => c.cue && c.at.slice(0, 10) >= since).length;
}

/**
 * True when the user has logged mornings before but none in the last
 * RULES.lapseDays days before `morning`. New users with no history are not lapsed.
 */
export function lapsed(data: Pick<Data, 'dreams' | 'mornings'>, morning: DateKey): boolean {
  const days = [...captureDays(data)].filter((d) => d < morning);
  if (!days.length) return false;
  const last = days.sort().pop()!;
  return daysBetween(last, morning) > RULES.lapseDays;
}

/** Days since the last logged morning (null if never). For the fresh-start card. */
export function daysSinceCapture(data: Pick<Data, 'dreams' | 'mornings'>, today: DateKey): number | null {
  const days = [...captureDays(data)].filter((d) => d <= today).sort();
  return days.length ? daysBetween(days[days.length - 1], today) : null;
}

/**
 * Latest lights-out that still allows the later (6 h) wake-up before the usual
 * wake time on `morning`. An earlier interruption seems to cost lucidity
 * (Erlacher et al. 2022; 04-sleep-timing).
 */
export function longWakeDeadline(profile: Profile, morning: DateKey, wakeMinutes: number): Date {
  const wake = parseKey(morning);
  wake.setMinutes(minutesOf(profile.waketime));
  const need = profile.sleepOnsetMin + RULES.wbtbOffsetsMin[0] + wakeMinutes + RULES.minSleepAfterWbtbMin;
  return new Date(wake.getTime() - need * 60_000);
}

/** Is this alarm the earlier (4.5 h) fallback rather than the preferred 6 h? */
export function isShortOffset(profile: Profile, start: Date, alarm: Date): boolean {
  return Math.round((alarm.getTime() - start.getTime()) / 60_000) < profile.sleepOnsetMin + RULES.wbtbOffsetsMin[0];
}

// ------------------------------------------------------------- technique ---

/**
 * SSILD first (simpler, recall-independent); once induction is underway,
 * alternate SSILD and MILD as a personal experiment; in the optimise phase use
 * the winner. ILDIS 2020 found them equally effective on average.
 */
export function chooseTechnique(data: Data, morning: DateKey): Technique {
  const { profile, state } = data;
  if (profile && profile.techniquePref !== 'auto') return profile.techniquePref;
  const exp = experimentResult(data);
  if (state.phase === 'optimise' && exp.winner) return exp.winner;
  const wbtbs = data.nights.filter((n) => n.wbtbDone && n.date < morning).length;
  if (state.phase === 'foundation' || wbtbs < 2) return 'ssild';
  const counts = { ssild: exp.ssild.nights, mild: exp.mild.nights };
  if (counts.ssild !== counts.mild) return counts.ssild < counts.mild ? 'ssild' : 'mild';
  return wbtbs % 2 === 0 ? 'ssild' : 'mild';
}

export interface ArmResult { nights: number; lucidNights: number; rate: number }
export interface ExperimentResult { ssild: ArmResult; mild: ArmResult; winner: Technique | null; message: string }

export function experimentResult(data: Pick<Data, 'nights' | 'dreams'>): ExperimentResult {
  const lucidDays = new Set(data.dreams.filter((d) => d.lucidity >= 1).map((d) => d.date));
  const arm = (t: Technique): ArmResult => {
    const ns = data.nights.filter((n) => n.wbtbDone && n.technique === t);
    const lucid = ns.filter((n) => lucidDays.has(n.date)).length;
    return { nights: ns.length, lucidNights: lucid, rate: ns.length ? lucid / ns.length : 0 };
  };
  const ssild = arm('ssild');
  const mild = arm('mild');
  const n = RULES.experimentNightsPerArm;
  if (ssild.nights < n || mild.nights < n) {
    const left = Math.max(0, n - ssild.nights) + Math.max(0, n - mild.nights);
    return { ssild, mild, winner: null, message: `Not enough data yet — about ${left} more wake-up nights to compare.` };
  }
  const diff = mild.lucidNights - ssild.lucidNights;
  if (Math.abs(diff) < 2) {
    return { ssild, mild, winner: 'ssild', message: 'No clear difference for you yet. Sticking with SSILD (simpler); keep logging.' };
  }
  const winner: Technique = diff > 0 ? 'mild' : 'ssild';
  return { ssild, mild, winner, message: `${winner.toUpperCase()} is working better for you so far.` };
}

// ----------------------------------------------------- adaptive wake time ---

/**
 * Adapt the wake period from how fast the user fell back asleep (02/04):
 * lying awake → shorter; instant sleep but no lucidity → longer.
 */
export function nextWakeMinutes(current: number, nights: NightLog[], dreams: Dream[]): number {
  const recent = nights
    .filter((n) => n.wbtbDone && n.fellAsleepMin !== null)
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(-4);
  if (recent.length < 3) return current;
  const slow = recent.filter((n) => (n.fellAsleepMin ?? 0) > RULES.slowSleepMin).length;
  if (slow >= 2) return Math.max(RULES.wakeMin, current - 10);
  const lucidDays = new Set(dreams.filter((d) => d.lucidity >= 1).map((d) => d.date));
  const allFast = recent.every((n) => (n.fellAsleepMin ?? 99) <= RULES.fastSleepMin);
  const noneLucid = recent.every((n) => !lucidDays.has(n.date));
  if (recent.length >= 4 && allFast && noneLucid) return Math.min(RULES.wakeMax, current + 10);
  return current;
}

// ------------------------------------------------------------ dreamsigns ---

export function dreamsigns(dreams: Dream[], min = 2): { tag: string; count: number }[] {
  const counts = new Map<string, number>();
  for (const d of dreams) for (const t of new Set(d.tags.map((x) => x.trim().toLowerCase()).filter(Boolean))) {
    counts.set(t, (counts.get(t) ?? 0) + 1);
  }
  return [...counts.entries()]
    .filter(([, c]) => c >= min)
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .map(([tag, count]) => ({ tag, count }));
}

/**
 * A long run of real practice with no lucid moment. Community forums call this
 * a dry spell and report that it is normal and that a rest week, a new
 * technique or simply carrying on all get people through it (research/13, D);
 * the card offers the choice rather than pushing.
 */
export function quietStretch(data: Data, today: DateKey): boolean {
  const { state, profile } = data;
  if (!profile || state.phase === 'foundation' || isPaused(state, today)) return false;
  if (state.quietSnoozedUntil && today < state.quietSnoozedUntil) return false;
  const start = addDays(today, -(RULES.quietWindowDays - 1));
  if (daysBetween(state.phaseSince, today) < RULES.quietWindowDays) return false;
  const captured = [...captureDays(data)].filter((d) => d >= start && d <= today).length;
  const wbtbs = new Set(data.nights.filter((n) => n.wbtbDone && n.date >= start && n.date <= today).map((n) => n.date)).size;
  const lucid = data.dreams.some((d) => d.lucidity >= 1 && d.date >= start && d.date <= today);
  return captured >= RULES.quietMinCaptureDays && wbtbs >= RULES.quietMinWbtb && !lucid;
}

/** Themes that recur in typical-dream surveys (being chased, falling, school, being late, flying; research/13). */
export const STARTER_THEMES = ['being chased', 'falling', 'school or exams', 'arriving late', 'flying', 'trying again and again'] as const;

/**
 * Tag suggestions for a dream: the user's own dreamsigns and tags first, then
 * the common themes to fill the list, so a new user with no history still has
 * something to tap.
 */
export function tagSuggestions(signs: string[], allTags: string[], limit = 12): string[] {
  const own = [...new Set([...signs, ...allTags])];
  if (own.length >= 6) return own;
  const starters = STARTER_THEMES.filter((t) => !own.includes(t));
  return [...own, ...starters].slice(0, limit);
}

/**
 * Protocol adaptive rule "Recall falls → return emphasis to Phase 1 actions".
 * After the recall phase, two weeks running below the recall target bring back
 * the recall basics. The phase is never demoted: wake-ups also catch dreams.
 */
export function recallDipped(data: Pick<Data, 'dreams' | 'state'>, today: DateKey): boolean {
  const { state } = data;
  if (state.phase === 'foundation' || daysBetween(state.phaseSince, today) < 14) return false;
  if (state.recallDipSnoozedUntil && today < state.recallDipSnoozedUntil) return false;
  return dreamsInWeek(data.dreams, today) < RULES.recallTargetPerWeek
    && dreamsInWeek(data.dreams, addDays(today, -7)) < RULES.recallTargetPerWeek;
}

/**
 * Opt-in morning nap (research/04 "Naps": Grade B lab, C home): on a sleep-in
 * morning, stay up about an hour, then nap with the technique. Offered only in
 * the morning, on sleep-in days, after the recall phase, never on the gentle
 * track, not while paused, not after a wake-up night, and not while nightmares
 * or sleep paralysis are recurring or mood and energy have dipped (the same
 * signals that hold back night-time wake-ups; research/08).
 */
export function napOffered(data: Data, now: Date): boolean {
  const { profile: p, state } = data;
  if (!p?.morningNaps || isGentleTrack(p) || state.phase === 'foundation') return false;
  const today = dateKeyOf(now);
  if (isPaused(state, today) || !p.sleepInDays.includes(now.getDay())) return false;
  if (distressSignal(data.dreams, today) || (state.throttleUntil && today <= state.throttleUntil)) return false;
  const mins = now.getHours() * 60 + now.getMinutes();
  if (mins < minutesOf(p.waketime) || now.getHours() >= RULES.napLatestHour) return false;
  return !data.nights.some((n) => n.date === today && n.wbtbDone);
}

/** Dreams from the last 7 days (up to today) that have no tags yet. */
export function untaggedThisWeek(dreams: Dream[], today: DateKey): Dream[] {
  const from = addDays(today, -6);
  return dreams.filter((d) => d.date >= from && d.date <= today && d.tags.length === 0)
    .sort((a, b) => a.date.localeCompare(b.date));
}

/**
 * Weekly journal review (protocol Phase 1; research/03): tagging turns a pile of
 * dreams into dreamsigns, which drive MILD targets and reality-check prompts.
 * Due weekly once there are untagged dreams from the past week.
 */
export function reviewDue(data: Pick<Data, 'dreams' | 'state'>, today: DateKey): boolean {
  const last = data.state.lastReview;
  if (last && daysBetween(last, today) < 7) return false;
  return untaggedThisWeek(data.dreams, today).length >= 2;
}

const GENERIC_PROMPTS = [
  'Read some text, look away, read it again. Did it change?',
  'Pinch your nose and try to breathe through it.',
  'Look at your hands. Count your fingers slowly.',
  'How did you get here? Trace back the last few minutes.',
  'Is anything about this moment odd or impossible?',
  'Look at a clock or screen, look away, look back.',
  'Try to push a finger gently through your palm.',
];

/** Reality-check prompt, tied to personal dreamsigns where possible (02: mindful, contextual checks). */
export function realityPrompt(dreams: Dream[], seed: number): string {
  const signs = dreamsigns(dreams).slice(0, 8);
  const generic = GENERIC_PROMPTS[Math.abs(seed) % GENERIC_PROMPTS.length];
  if (signs.length && seed % 2 === 0) {
    const s = signs[Math.abs(seed >> 1) % signs.length].tag;
    return `"${s}" keeps showing up in your dreams. Anything like it around you right now? ${generic}`;
  }
  return generic;
}

// --------------------------------------------------------------- lessons ---

/** Lesson ids worth reading now, in order, for each phase. A lesson shows on Today until it has been opened. */
export const LESSON_ORDER: Record<Phase, string[]> = {
  foundation: ['start', 'recall', 'safety'],
  induction: ['wbtb', 'ssild', 'mild', 'sleep-fast', 'sleep-protect', 'lucid', 'paralysis'],
  optimise: ['lucid', 'paralysis', 'reality', 'how'],
};

/** The next unread lesson for the user's phase (one at a time), or null. */
export function nextLesson(state: Pick<AppState, 'phase' | 'lessonsRead'>): string | null {
  const read = new Set(state.lessonsRead ?? []);
  return LESSON_ORDER[state.phase].find((id) => !read.has(id)) ?? null;
}

// ------------------------------------------------------------ milestones ---

export interface Milestone { id: string; title: string; done: boolean }

export function milestones(data: Data): Milestone[] {
  const d = data.dreams;
  const has = (m: Dream['markers'][number]) => d.some((x) => x.markers.includes(m));
  const list: [string, string, boolean][] = [
    ['setup', 'Set up your plan', !!data.profile],
    ['first-dream', 'Record your first dream', d.length >= 1],
    ['seven-dreams', 'Record 7 dreams', d.length >= 7],
    ['dreamsign', 'Find your first dreamsign', dreamsigns(d).length >= 1],
    ['recall-week', 'Recall 3+ dreams in a week', d.some((x) => dreamsInWeek(d, x.date) >= 3)],
    ['first-wbtb', 'Complete your first wake-up night', data.nights.some((n) => n.wbtbDone)],
    ['dreamt-of-ld', 'Dream about lucid dreaming', has('dreamt-of-ld')],
    ['questioned', 'Question reality inside a dream', has('questioned') || has('rc-in-dream')],
    ['first-lucid', 'First lucid moment', d.some((x) => x.lucidity >= 1)],
    ['lrlr', 'Signal with your eyes (left-right) while lucid', has('lrlr')],
    ['clear-lucid', 'A clear lucid dream', d.some((x) => x.lucidity >= 2)],
    ['stable-lucid', 'A long, stable lucid dream', d.some((x) => x.lucidity >= 3)],
    ['five-lucid', 'Five lucid dreams', d.filter((x) => x.lucidity >= 1).length >= 5],
  ];
  return list.map(([id, title, done]) => ({ id, title, done }));
}

export function lucidInWindow(dreams: Dream[], end: DateKey, days: number): number {
  const start = addDays(end, -(days - 1));
  return new Set(dreams.filter((d) => d.lucidity >= 1 && d.date >= start && d.date <= end).map((d) => d.date)).size;
}

/**
 * The weekly summary a user may send to their accountability buddy
 * (research/09: supportive accountability). Plain text; the user shares it.
 */
export function weekSummary(data: Pick<Data, 'dreams' | 'mornings' | 'nights'>, today: DateKey): string {
  const since = addDays(today, -7);
  const inWeek = (d: DateKey) => d > since && d <= today;
  const logged = captureRate(captureDays(data), today, 7);
  const dreams = data.dreams.filter((d) => inWeek(d.date)).length;
  const wakeUps = data.nights.filter((n) => n.wbtbDone && inWeek(n.date)).length;
  const lucid = lucidInWindow(data.dreams, today, 7);
  const parts = [`${logged}/7 mornings logged`, `${dreams} ${dreams === 1 ? 'dream' : 'dreams'} recalled`];
  if (wakeUps) parts.push(`${wakeUps} wake-up ${wakeUps === 1 ? 'night' : 'nights'}`);
  parts.push(`${lucid} lucid`);
  return `Lucid Learning Lab — my week: ${parts.join(', ')}. Keep me honest!`;
}

/** Hours of sleep the plan allows, for display. */
export function plannedSleepHours(profile: Profile): number {
  return Math.round((sleepWindow(profile.bedtime, profile.waketime) / 60) * 10) / 10;
}

export const minutesUntil = (from: Date, to: Date) => Math.round((to.getTime() - from.getTime()) / 60000);
export { minutesOf };

/**
 * Real alarm time from the moment the user actually turned the lights out
 * (people rarely go to bed exactly on schedule). Same cycle rules as wbtbOffset.
 */
export function alarmFromStart(profile: Profile, start: Date, wakeMinutes: number): Date | null {
  const wake = new Date(start);
  wake.setHours(0, minutesOf(profile.waketime), 0, 0);
  if (wake <= start) wake.setDate(wake.getDate() + 1);
  const window = (wake.getTime() - start.getTime()) / 60000;
  if (window < RULES.minPlannedSleepMin) return null;
  for (const afterOnset of RULES.wbtbOffsetsMin) {
    const offset = profile.sleepOnsetMin + afterOnset;
    if (window - offset - wakeMinutes >= RULES.minSleepAfterWbtbMin) return new Date(start.getTime() + offset * 60000);
  }
  return null;
}

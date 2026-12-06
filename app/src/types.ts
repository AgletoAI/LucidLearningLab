/** Date key in local time, "YYYY-MM-DD". Night data is keyed by the MORNING it ends on. */
export type DateKey = string;
/** Clock time "HH:MM" (24h). */
export type ClockTime = string;

export type Phase = 'foundation' | 'induction' | 'optimise';
export type Technique = 'ssild' | 'mild';
export type CommitmentLevel = 1 | 2 | 3;
export type PriorLucid = 'never' | 'once' | 'few' | 'monthly' | 'weekly';

/** 0 none · 1 fleeting ("I'm dreaming!" then lost it) · 2 clear · 3 stable & long */
export type Lucidity = 0 | 1 | 2 | 3;

export const MARKERS = [
  'questioned',      // questioned whether it was a dream
  'dreamt-of-ld',    // dreamt about lucid dreaming / the app / the practice
  'rc-in-dream',     // did a reality check inside the dream
  'false-awakening', // dreamt of waking up
  'lrlr',            // made the left-right eye signal
  'heard-cue',       // heard the sound cue inside the dream (TLR incorporation)
  'nightmare',
  'sleep-paralysis',
] as const;
export type Marker = (typeof MARKERS)[number];

export interface SafetyScreen {
  /** Conditions for which the default protocol switches to the gentle track. */
  flags: string[];
  /** True when the user explicitly chose the full protocol despite flags. */
  overridden: boolean;
}

export interface Profile {
  createdAt: string;
  bedtime: ClockTime;
  waketime: ClockTime;
  /** Usual minutes to fall asleep at bedtime. */
  sleepOnsetMin: number;
  /** Days of the week (0=Sun) on which the user can sleep in. */
  sleepInDays: number[];
  baselineRecallPerWeek: number;
  priorLucid: PriorLucid;
  safety: SafetyScreen;
  plans: { morning: string; evening: string; alarm: string };
  commitment: CommitmentLevel;
  wbtbPerWeek: 2 | 3;
  rc: { start: ClockTime; end: ClockTime; perDay: number };
  techniquePref: 'auto' | Technique;
  cue: { enabled: boolean; volume: number };
  voiceURI: string | null;
  /** What the user looks forward to during the wake period (temptation bundle). */
  treat: string;
  buddy: string;
  /** Opt-in weekend morning nap sessions (research/04 "Naps"). */
  morningNaps?: boolean;
  /** What I will do first once I realise I'm dreaming (an implementation intention; research/12). */
  lucidGoal?: string;
  /** Does not picture things in the mind's eye: MILD and the seed use words and feelings instead (research/13). */
  noImagery?: boolean;
  /** The user's own recorded voice prompt, played softly while falling back asleep (research/12). Stored on this device only. */
  ownVoiceId?: string | null;
  /** False turns the spoken sleep-onset prompts off. Default on, once the user has set a seed or recorded a prompt. */
  seedPrompts?: boolean;
}

export interface AppState {
  phase: Phase;
  phaseSince: DateKey;
  wakeMinutes: number;
  /** Throttle (max 1 WBTB/week) active until this date (inclusive). */
  throttleUntil: DateKey | null;
  /** All induction paused until this date (inclusive), or indefinitely if 'indefinite'. */
  pausedUntil: DateKey | 'indefinite' | null;
  pauseReason: string | null;
  /** Per-night manual overrides: skip WBTB on that morning's night. */
  skipNights: DateKey[];
  /** Forced WBTB nights (user asked for one; still subject to safety rules). */
  extraNights: DateKey[];
  lastSafetyCheck: DateKey | null;
  /** Last time the user exported a backup (the data exists only on this device). */
  lastBackup: DateKey | null;
  /** "Not now" on the backup reminder: don't ask again before this date. */
  backupSnoozedUntil?: DateKey | null;
  /** "Not now" on the early wake-up offer for low recall. */
  recallOfferSnoozedUntil?: DateKey | null;
  /** Guided SSILD practices done at lights out (Phase 1 familiarisation, gentle track). */
  bedtimePractices?: number;
  /** Last weekly journal review (tags → dreamsigns). */
  lastReview?: DateKey | null;
  /** "Got it" on the recall-dip card. */
  recallDipSnoozedUntil?: DateKey | null;
  /** "Got it" / any choice on the quiet-stretch card: don't show it again before this date (research/13). */
  quietSnoozedUntil?: DateKey | null;
  /** Lessons the user has opened (drives the "2-minute read" card on Today). */
  lessonsRead?: string[];
}

export interface Dream {
  id: string;
  date: DateKey;
  createdAt: string;
  title: string;
  text: string;
  audioId: string | null;
  lucidity: Lucidity;
  markers: Marker[];
  tags: string[];
  afterWbtb: boolean;
}

export interface Morning {
  date: DateKey;
  noRecall: boolean;
  /** 1–5; 0 = not rated (e.g. a one-tap "no dream" morning). */
  sleepQuality: number;
  energy: number;
  mood: number;
}

export interface NightLog {
  date: DateKey;
  wbtbPlanned: boolean;
  wbtbDone: boolean;
  skippedReason: string | null;
  alarmAt: string | null;
  wakeMinutesPlanned: number | null;
  wakeMinutesActual: number | null;
  technique: Technique | null;
  cue: boolean;
  /** Morning check-in after a cue night: did a cue wake you? null = not answered. */
  cueWoke?: boolean | null;
  /** Tonight's dream seed (a theme to incubate), and whether it showed up in a remembered dream. */
  seed?: string | null;
  seedAppeared?: boolean | null;
  /** Used the slow-breathing aid to fall back asleep. */
  onsetAssist?: boolean;
  /** Self-estimated minutes to fall back asleep after the technique. */
  fellAsleepMin: number | null;
}

export interface RealityCheckLog {
  at: string;
  prompt: string;
  completed: boolean;
  /** The lucidity cue was played at the start of this check (spaced cue pairing; research/12). */
  cue?: boolean;
}

export interface SafetyCheck {
  date: DateKey;
  answers: number[];
}

export interface Data {
  profile: Profile | null;
  state: AppState;
  dreams: Dream[];
  mornings: Morning[];
  nights: NightLog[];
  checks: RealityCheckLog[];
  safety: SafetyCheck[];
}

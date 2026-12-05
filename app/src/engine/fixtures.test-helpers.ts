/** Shared test fixtures (only imported by *.test.ts files). */
import { defaultState } from './protocol';
import type { Data, Dream, NightLog, Profile } from '../types';

export const profile = (over: Partial<Profile> = {}): Profile => ({
  createdAt: '2026-01-01T00:00:00Z',
  bedtime: '23:00',
  waketime: '07:30',
  sleepOnsetMin: 15,
  sleepInDays: [0, 6],
  baselineRecallPerWeek: 1,
  priorLucid: 'never',
  safety: { flags: [], overridden: false },
  plans: { morning: '', evening: '', alarm: '' },
  commitment: 2,
  wbtbPerWeek: 3,
  rc: { start: '09:00', end: '21:00', perDay: 4 },
  techniquePref: 'auto',
  cue: { enabled: false, volume: 0.3 },
  voiceURI: null,
  treat: '',
  buddy: '',
  ...over,
});

export const data = (over: Partial<Data> = {}): Data => ({
  profile: profile(),
  state: { ...defaultState('2026-01-01'), phase: 'induction' },
  dreams: [],
  mornings: [],
  nights: [],
  checks: [],
  safety: [],
  ...over,
});

let id = 0;
export const dream = (date: string, over: Partial<Dream> = {}): Dream => ({
  id: String(id++), date, createdAt: date, title: '', text: 'x', audioId: null,
  lucidity: 0, markers: [], tags: [], afterWbtb: false, ...over,
});
export const night = (date: string, over: Partial<NightLog> = {}): NightLog => ({
  date, wbtbPlanned: true, wbtbDone: true, skippedReason: null, alarmAt: null,
  wakeMinutesPlanned: 20, wakeMinutesActual: 20, technique: 'ssild', cue: false, fellAsleepMin: 10, ...over,
});


/**
 * App-wide state: loaded once from IndexedDB, kept in memory, every change is
 * written straight back to the device.
 */
import { createContext } from 'preact';
import { useContext, useEffect, useState } from 'preact/hooks';
import * as db from './db';
import { defaultState, evaluatePhase, nextWakeMinutes, RULES, shouldThrottle } from './engine/protocol';
import { addDays, dateKey } from './engine/time';
import type { AppState, Data, Dream, Morning, NightLog, Profile, RealityCheckLog, SafetyCheck } from './types';

type Listener = () => void;

export class Store {
  data: Data;
  private listeners = new Set<Listener>();

  constructor(data: Data) {
    this.data = data;
  }

  static async load(): Promise<Store> {
    const store = new Store(await db.loadAll(defaultState(dateKey(new Date()))));
    await store.dailyMaintenance();
    return store;
  }

  subscribe(fn: Listener) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  private emit() {
    this.data = { ...this.data };
    this.listeners.forEach((l) => l());
  }

  async setProfile(profile: Profile) {
    this.data.profile = profile;
    await db.put('kv', profile, 'profile');
    this.emit();
  }

  async setState(patch: Partial<AppState>) {
    this.data.state = { ...this.data.state, ...patch };
    await db.put('kv', this.data.state, 'state');
    this.emit();
  }

  async saveDream(d: Dream) {
    this.data.dreams = [...this.data.dreams.filter((x) => x.id !== d.id), d];
    await db.put('dreams', d);
    await this.afterLog();
  }

  async deleteDream(id: string) {
    const d = this.data.dreams.find((x) => x.id === id);
    if (d?.audioId) await db.deleteAudio(d.audioId);
    this.data.dreams = this.data.dreams.filter((x) => x.id !== id);
    await db.del('dreams', id);
    this.emit();
  }

  async saveMorning(m: Morning) {
    this.data.mornings = [...this.data.mornings.filter((x) => x.date !== m.date), m];
    await db.put('mornings', m);
    await this.afterLog();
  }

  async saveNight(n: NightLog) {
    this.data.nights = [...this.data.nights.filter((x) => x.date !== n.date), n];
    await db.put('nights', n);
    await this.afterLog();
  }

  async logCheck(c: RealityCheckLog) {
    this.data.checks = [...this.data.checks, c];
    await db.put('checks', c);
    this.emit();
  }

  async saveSafety(s: SafetyCheck) {
    this.data.safety = [...this.data.safety.filter((x) => x.date !== s.date), s];
    await db.put('safety', s);
    await this.setState({ lastSafetyCheck: s.date });
  }

  /** Re-run the adaptive rules after anything is logged. */
  private async afterLog() {
    await this.dailyMaintenance();
    this.emit();
  }

  /** Phase progression, throttle, wake-period adaptation, expiring pauses. */
  async dailyMaintenance() {
    const today = dateKey(new Date());
    const { state } = this.data;
    const patch: Partial<AppState> = {};
    if (this.data.profile) {
      const phase = evaluatePhase(this.data, today);
      if (phase !== state.phase) Object.assign(patch, { phase, phaseSince: today });
      if (shouldThrottle(this.data.mornings, today) && (!state.throttleUntil || state.throttleUntil < today)) {
        patch.throttleUntil = addDays(today, RULES.throttleDays);
      }
      const wake = nextWakeMinutes(state.wakeMinutes, this.data.nights, this.data.dreams);
      if (wake !== state.wakeMinutes) patch.wakeMinutes = wake;
    }
    if (state.pausedUntil && state.pausedUntil !== 'indefinite' && state.pausedUntil < today) {
      Object.assign(patch, { pausedUntil: null, pauseReason: null });
    }
    patch.skipNights = state.skipNights.filter((d) => d >= today);
    patch.extraNights = state.extraNights.filter((d) => d >= today);
    this.data.state = { ...state, ...patch };
    await db.put('kv', this.data.state, 'state');
  }
}

export const StoreContext = createContext<Store | null>(null);

/** Subscribe a component to the store; re-renders on every change. */
export function useStore(): [Data, Store] {
  const store = useContext(StoreContext);
  if (!store) throw new Error('Store missing');
  const [, force] = useState(0);
  useEffect(() => {
    const unsub = store.subscribe(() => force((n) => n + 1));
    return () => { unsub(); };
  }, [store]);
  return [store.data, store];
}

export const newId = () =>
  (crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(16).slice(2)}`);

import 'fake-indexeddb/auto';
import { beforeEach, describe, expect, it } from 'vitest';
import { dream, night, data as fixtureData } from './engine/fixtures.test-helpers';
import { exportAll, getAll, get, hasAudio, importAll, loadAll, parseBackup, put, wipeEverything } from './db';
import { defaultState } from './engine/protocol';
import type { Dream, Profile } from './types';

const store: Record<string, string> = {};
(globalThis as unknown as { localStorage: Storage }).localStorage = {
  getItem: (k: string) => store[k] ?? null, setItem: (k: string, v: string) => { store[k] = v; }, removeItem: (k: string) => { delete store[k]; },
  clear: () => Object.keys(store).forEach((k) => delete store[k]), key: (i: number) => Object.keys(store)[i] ?? null,
  get length() { return Object.keys(store).length; },
} as Storage;
Object.defineProperty(globalThis.localStorage, 'length', { get: () => Object.keys(store).length });
// Object.keys(localStorage) must list the stored keys, so mirror them as own properties.
const mirror = new Proxy(globalThis.localStorage, { ownKeys: () => Object.keys(store), getOwnPropertyDescriptor: (_t, k) => (k in store ? { enumerable: true, configurable: true, value: store[k as string] } : undefined) });
(globalThis as unknown as { localStorage: Storage }).localStorage = mirror;

const today = '2026-02-01';
const backup = () => ({ app: 'lucid-learning-lab', version: 1, exportedAt: '2026-02-01T00:00:00Z', audio: {}, data: fixtureData({ dreams: [dream('2026-01-30', { id: 'a', text: 'from the backup' })], nights: [night('2026-01-30')] }) });

async function seedDevice() {
  const d = fixtureData({ dreams: [dream('2026-01-20', { id: 'keep-me', text: 'already on this phone' })] });
  await put('kv', d.profile, 'profile');
  await put('kv', d.state, 'state');
  await put('dreams', d.dreams[0]);
}

beforeEach(async () => { await wipeEverything(); Object.keys(store).forEach((k) => delete store[k]); });

describe('restoring a backup', () => {
  it('restores a valid backup in full', async () => {
    await seedDevice();
    await importAll(backup());
    const loaded = await loadAll(defaultState(today));
    expect(loaded.dreams.map((x) => x.id)).toEqual(['a']);
    expect(loaded.nights).toHaveLength(1);
    expect(loaded.profile?.bedtime).toBe('23:00');
  });

  it.each([
    ['not an object', 'hello'],
    ['another app', { app: 'something-else', data: {} }],
    ['no data', { app: 'lucid-learning-lab' }],
    ['a list that is not a list', { app: 'lucid-learning-lab', version: 1, data: { dreams: 'oops' } }],
    ['a newer version', { app: 'lucid-learning-lab', version: 99, data: {} }],
  ])('refuses a bad file (%s) and leaves the journal on the phone untouched', async (_name, file) => {
    await seedDevice();
    await expect(importAll(file)).rejects.toThrow();
    const dreams = await getAll<Dream>('dreams');
    expect(dreams.map((x) => x.id)).toEqual(['keep-me']);
    expect(await get<Profile>('kv', 'profile')).toBeDefined();
  });

  it('skips damaged records, keeps the rest and reports how many', async () => {
    const file = backup();
    (file.data.dreams as unknown[]).push({ nope: true }, null, 5);
    (file.data.nights as unknown[]).push({ noDate: 1 });
    const { skipped } = await importAll(file);
    expect(skipped).toBe(4);
    expect((await getAll<Dream>('dreams')).map((x) => x.id)).toEqual(['a']);
  });

  it('fills in fields an older backup does not have, instead of crashing later', () => {
    const file = backup();
    const old = { ...file, data: { ...file.data, state: undefined, profile: { bedtime: '22:30', waketime: '06:30', commitment: 1 }, dreams: [{ id: 'old', date: '2025-12-01', text: 'x' }] } };
    const { data } = parseBackup(old, today);
    expect(data.profile?.cue.enabled).toBe(false);
    expect(data.profile?.rc.perDay).toBe(4);
    expect(data.profile?.bedtime).toBe('22:30');
    expect(data.dreams[0]).toMatchObject({ tags: [], markers: [], lucidity: 0, audioId: null, afterWbtb: false });
    expect(data.state.phase).toBe('foundation');
  });
});

describe('backups and voice notes', () => {
  it('knows when a text-only backup would leave recordings behind', () => {
    expect(hasAudio(fixtureData())).toBe(false);
    expect(hasAudio(fixtureData({ dreams: [dream('2026-01-01', { audioId: 'x' })] }))).toBe(true);
    expect(hasAudio(fixtureData({ profile: { ...fixtureData().profile!, ownVoiceId: 'y' } }))).toBe(true);
  });

  it('round-trips a voice note through export and import', async () => {
    const { saveAudio, loadAudio } = await import('./db');
    await saveAudio('note1', new Blob(['hello audio'], { type: 'audio/webm' }));
    const d = fixtureData({ dreams: [dream('2026-01-30', { id: 'v', audioId: 'note1' })] });
    const file = await exportAll(d, true);
    expect(Object.keys(file.audio)).toEqual(['note1']);
    await wipeEverything();
    await importAll(JSON.parse(JSON.stringify(file)));
    expect(await (await loadAudio('note1'))!.text()).toBe('hello audio');
  });
});

describe('deleting everything', () => {
  it('also clears a night or nap session left in localStorage', async () => {
    store['lll-night-session'] = '{"night":"2026-02-01"}';
    store['lll-nap-session'] = '{}';
    store['unrelated'] = 'stay';
    await wipeEverything();
    expect(store['lll-night-session']).toBeUndefined();
    expect(store['lll-nap-session']).toBeUndefined();
    expect(store['unrelated']).toBe('stay');
  });
});

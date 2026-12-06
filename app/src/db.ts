/**
 * On-device storage (IndexedDB). Nothing is ever sent anywhere.
 */
import { defaultProfile, defaultState } from './engine/protocol';
import { dateKey } from './engine/time';
import type { AppState, Data, Dream, Morning, NightLog, Profile, RealityCheckLog, SafetyCheck } from './types';

const DB_NAME = 'lucid-learning-lab';
const VERSION = 1;

type StoreName = 'kv' | 'dreams' | 'mornings' | 'nights' | 'checks' | 'safety' | 'audio';

let dbPromise: Promise<IDBDatabase> | null = null;

function open(): Promise<IDBDatabase> {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      db.createObjectStore('kv');
      db.createObjectStore('dreams', { keyPath: 'id' });
      db.createObjectStore('mornings', { keyPath: 'date' });
      db.createObjectStore('nights', { keyPath: 'date' });
      db.createObjectStore('checks', { keyPath: 'at' });
      db.createObjectStore('safety', { keyPath: 'date' });
      db.createObjectStore('audio');
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
  return dbPromise;
}

function wrap<T>(req: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function tx(store: StoreName, mode: IDBTransactionMode = 'readonly') {
  return (await open()).transaction(store, mode).objectStore(store);
}

export async function getAll<T>(store: StoreName): Promise<T[]> {
  return wrap((await tx(store)).getAll()) as Promise<T[]>;
}
export async function put(store: StoreName, value: unknown, key?: IDBValidKey): Promise<void> {
  await wrap((await tx(store, 'readwrite')).put(value, key));
}
export async function del(store: StoreName, key: IDBValidKey): Promise<void> {
  await wrap((await tx(store, 'readwrite')).delete(key));
}
export async function get<T>(store: StoreName, key: IDBValidKey): Promise<T | undefined> {
  return wrap((await tx(store)).get(key)) as Promise<T | undefined>;
}

export async function loadAll(fallbackState: AppState): Promise<Data> {
  const [profile, state, dreams, mornings, nights, checks, safety] = await Promise.all([
    get<Profile>('kv', 'profile'),
    get<AppState>('kv', 'state'),
    getAll<Dream>('dreams'),
    getAll<Morning>('mornings'),
    getAll<NightLog>('nights'),
    getAll<RealityCheckLog>('checks'),
    getAll<SafetyCheck>('safety'),
  ]);
  return {
    profile: profile ?? null,
    state: { ...fallbackState, ...(state ?? {}) },
    dreams, mornings, nights, checks, safety,
  };
}

export const saveAudio = (id: string, blob: Blob) => put('audio', blob, id);
export const loadAudio = (id: string) => get<Blob>('audio', id);
export const deleteAudio = (id: string) => del('audio', id);

/** localStorage keys that belong to the app (night and nap sessions, storage prompt). */
const LOCAL_KEYS = /^lll-/;

export async function wipeEverything(): Promise<void> {
  const db = await open();
  db.close();
  dbPromise = null;
  await new Promise<void>((resolve, reject) => {
    const req = indexedDB.deleteDatabase(DB_NAME);
    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error);
    req.onblocked = () => resolve();
  });
  // A night or nap session left behind would resume in the next profile.
  try {
    for (const k of Object.keys(localStorage)) if (LOCAL_KEYS.test(k)) localStorage.removeItem(k);
  } catch { /* storage unavailable: nothing to clear */ }
}

// ---------------------------------------------------------- export/import ---

export interface ExportFile {
  app: 'lucid-learning-lab';
  version: 1;
  exportedAt: string;
  data: Data;
  audio: Record<string, { type: string; base64: string }>;
}

async function blobToBase64(b: Blob): Promise<string> {
  const buf = new Uint8Array(await b.arrayBuffer());
  let s = '';
  for (let i = 0; i < buf.length; i += 0x8000) s += String.fromCharCode(...buf.subarray(i, i + 0x8000));
  return btoa(s);
}

function base64ToBlob(b64: string, type: string): Blob {
  const bin = atob(b64);
  const arr = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
  return new Blob([arr], { type });
}

/** Does this journal have recordings (voice notes or the own-voice prompt) that a text-only backup would leave out? */
export const hasAudio = (data: Data): boolean => data.dreams.some((d) => !!d.audioId) || !!data.profile?.ownVoiceId;

export async function exportAll(data: Data, includeAudio: boolean): Promise<ExportFile> {
  const audio: ExportFile['audio'] = {};
  if (includeAudio) {
    // Voice notes, plus the user's own-voice sleep prompt (research/12), so a restore keeps both.
    const ids = [...data.dreams.map((d) => d.audioId), data.profile?.ownVoiceId];
    for (const id of ids) {
      if (!id) continue;
      const blob = await loadAudio(id);
      if (blob) audio[id] = { type: blob.type, base64: await blobToBase64(blob) };
    }
  }
  return { app: 'lucid-learning-lab', version: 1, exportedAt: new Date().toISOString(), data, audio };
}

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const str = (v: unknown, d = ''): string => (typeof v === 'string' ? v : d);

export interface ParsedBackup { data: Data; audio: ExportFile['audio']; skipped: number }

/**
 * Check a backup file and bring it up to the current shape BEFORE anything on
 * the device is touched. Throws a plain-language error if it cannot be used;
 * records that are too damaged to keep are skipped and counted.
 */
export function parseBackup(raw: unknown, today = dateKey(new Date())): ParsedBackup {
  if (!isObj(raw) || raw.app !== 'lucid-learning-lab' || !isObj(raw.data)) throw new Error('This is not a Lucid Learning Lab backup file.');
  if (typeof raw.version === 'number' && raw.version > 1) throw new Error('This backup was made by a newer version of the app. Update the app and try again.');
  const d = raw.data;
  let skipped = 0;
  const list = <T>(v: unknown, keep: (x: Record<string, unknown>) => T | null): T[] => {
    if (v === undefined) return [];
    if (!Array.isArray(v)) throw new Error('The backup file is damaged (a list is missing).');
    const out: T[] = [];
    for (const x of v) {
      const k = isObj(x) ? keep(x) : null;
      if (k) out.push(k); else skipped++;
    }
    return out;
  };
  const dreams = list<Dream>(d.dreams, (x) => (typeof x.id === 'string' && typeof x.date === 'string' ? {
    ...(x as unknown as Dream),
    title: str(x.title), text: str(x.text), createdAt: str(x.createdAt, new Date().toISOString()),
    audioId: typeof x.audioId === 'string' ? x.audioId : null,
    lucidity: ([0, 1, 2, 3] as const).includes(x.lucidity as 0) ? (x.lucidity as 0) : 0,
    markers: Array.isArray(x.markers) ? (x.markers as Dream['markers']) : [],
    tags: Array.isArray(x.tags) ? (x.tags as unknown[]).filter((t): t is string => typeof t === 'string') : [],
    afterWbtb: x.afterWbtb === true,
  } : null));
  const byDate = <T extends { date: string }>(v: unknown) => list<T>(v, (x) => (typeof x.date === 'string' ? (x as unknown as T) : null));
  const mornings = byDate<Morning>(d.mornings);
  const nights = byDate<NightLog>(d.nights);
  const safety = byDate<SafetyCheck>(d.safety);
  const checks = list<RealityCheckLog>(d.checks, (x) => (typeof x.at === 'string' ? (x as unknown as RealityCheckLog) : null));
  const profile = isObj(d.profile)
    ? ({ ...defaultProfile(), ...d.profile, cue: { ...defaultProfile().cue, ...(isObj(d.profile.cue) ? d.profile.cue : {}) }, rc: { ...defaultProfile().rc, ...(isObj(d.profile.rc) ? d.profile.rc : {}) },
        plans: { ...defaultProfile().plans, ...(isObj(d.profile.plans) ? d.profile.plans : {}) }, safety: { ...defaultProfile().safety, ...(isObj(d.profile.safety) ? d.profile.safety : {}) } } as Profile)
    : null;
  const state = { ...defaultState(today), ...(isObj(d.state) ? d.state : {}) } as AppState;
  const audio: ExportFile['audio'] = {};
  if (isObj(raw.audio)) {
    for (const [id, a] of Object.entries(raw.audio)) if (isObj(a) && typeof a.base64 === 'string') audio[id] = { type: str(a.type, 'audio/webm'), base64: a.base64 };
  }
  return { data: { profile, state, dreams, mornings, nights, checks, safety }, audio, skipped };
}

/**
 * Replace everything on the device with a backup. All-or-nothing: the stores are
 * cleared and refilled in ONE transaction, so if anything fails the journal
 * that was there stays exactly as it was.
 */
export async function importAll(file: unknown): Promise<{ skipped: number }> {
  const { data, audio, skipped } = parseBackup(file);
  const blobs = Object.entries(audio).map(([id, a]) => [id, base64ToBlob(a.base64, a.type)] as const);
  const db = await open();
  await new Promise<void>((resolve, reject) => {
    const names: StoreName[] = ['kv', 'dreams', 'mornings', 'nights', 'checks', 'safety', 'audio'];
    const tx = db.transaction(names, 'readwrite');
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error ?? new Error('The backup could not be restored. Nothing was changed.'));
    names.forEach((n) => tx.objectStore(n).clear());
    if (data.profile) tx.objectStore('kv').put(data.profile, 'profile');
    tx.objectStore('kv').put(data.state, 'state');
    data.dreams.forEach((x) => tx.objectStore('dreams').put(x));
    data.mornings.forEach((x) => tx.objectStore('mornings').put(x));
    data.nights.forEach((x) => tx.objectStore('nights').put(x));
    data.checks.forEach((x) => tx.objectStore('checks').put(x));
    data.safety.forEach((x) => tx.objectStore('safety').put(x));
    blobs.forEach(([id, b]) => tx.objectStore('audio').put(b, id));
  });
  return { skipped };
}

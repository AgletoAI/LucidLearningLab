/**
 * On-device storage (IndexedDB). Nothing is ever sent anywhere.
 */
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

export async function importAll(file: ExportFile): Promise<void> {
  if (file.app !== 'lucid-learning-lab' || !file.data) throw new Error('This is not a Lucid Learning Lab backup file.');
  await wipeEverything();
  const { data } = file;
  if (data.profile) await put('kv', data.profile, 'profile');
  await put('kv', data.state, 'state');
  for (const d of data.dreams) await put('dreams', d);
  for (const m of data.mornings) await put('mornings', m);
  for (const n of data.nights) await put('nights', n);
  for (const c of data.checks) await put('checks', c);
  for (const s of data.safety) await put('safety', s);
  for (const [id, a] of Object.entries(file.audio ?? {})) await saveAudio(id, base64ToBlob(a.base64, a.type));
}

/**
 * Getting a backup file out of the app. The data exists only on this device,
 * so backups matter (research/11-app-platform.md).
 *
 * - Android app: write the file to the app's cache, then open the system share
 *   sheet so the user picks where it goes (Files, a USB stick, their own cloud).
 *   The app itself never uploads anything.
 * - Browser: use the share sheet if it accepts files (iPhone), else a download.
 */
import { Capacitor } from '@capacitor/core';
import { Directory, Encoding, Filesystem } from '@capacitor/filesystem';
import { Share } from '@capacitor/share';

/** Earlier backup files left in the app's cache are full plaintext copies of the journal: clear them before writing a new one. */
async function clearOldBackups(): Promise<void> {
  try {
    const { files } = await Filesystem.readdir({ path: '', directory: Directory.Cache });
    for (const f of files) if (/^lucid-learning-lab-.*\.json$/.test(f.name)) await Filesystem.deleteFile({ path: f.name, directory: Directory.Cache });
  } catch { /* nothing to clear */ }
}

export async function saveBackupFile(name: string, json: string): Promise<void> {
  if (Capacitor.isNativePlatform()) {
    await clearOldBackups();
    const { uri } = await Filesystem.writeFile({ path: name, data: json, directory: Directory.Cache, encoding: Encoding.UTF8 });
    await Share.share({ title: 'Lucid Learning Lab backup', files: [uri] });
    return;
  }
  const file = new File([json], name, { type: 'application/json' });
  const nav = navigator as Navigator & { canShare?: (d: { files: File[] }) => boolean };
  if (nav.canShare?.({ files: [file] }) && /iPhone|iPad|Android/.test(navigator.userAgent)) {
    try {
      await navigator.share({ files: [file], title: 'Lucid Learning Lab backup' });
      return;
    } catch (e) {
      if ((e as Error).name === 'AbortError') throw e;
    }
  }
  const url = URL.createObjectURL(file);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/**
 * Share plain text through the system share sheet. Android System WebView has
 * no navigator.share, so the native app uses the Share plugin. Falls back to
 * the clipboard. Returns what happened, so the caller can tell the user.
 */
export async function shareText(text: string): Promise<'shared' | 'copied' | 'cancelled'> {
  try {
    if (Capacitor.isNativePlatform()) {
      await Share.share({ text });
      return 'shared';
    }
    if (navigator.share) {
      await navigator.share({ text });
      return 'shared';
    }
    await navigator.clipboard.writeText(text);
    return 'copied';
  } catch {
    return 'cancelled';
  }
}

const ASKED = 'lll-persist-asked';

/**
 * Ask the browser not to evict our storage. Granted by heuristics (e.g.
 * installed to Home Screen). Firefox may show a prompt, so ask only once;
 * after that, just report the current status.
 */
export async function requestPersistence(): Promise<boolean | null> {
  if (Capacitor.isNativePlatform() || !navigator.storage?.persist) return null;
  try {
    if (await navigator.storage.persisted()) return true;
    if (localStorage.getItem(ASKED)) return false;
    localStorage.setItem(ASKED, '1');
    return await navigator.storage.persist();
  } catch {
    return null;
  }
}

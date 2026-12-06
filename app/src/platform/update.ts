/**
 * "A new version is ready" for the web app.
 *
 * The offline worker (public/sw.js) installs a new release by itself and takes
 * over at once, but the page that is already open keeps running the old code
 * until it is reloaded. This tells the page when that happens, so it can offer a
 * reload. It never reloads on its own: that could interrupt a recording.
 * Only the app's own files are fetched.
 */
import { Capacitor } from '@capacitor/core';

/** The part of `navigator.serviceWorker` this needs (so tests can fake it). */
export interface WorkerContainer extends EventTarget { controller: unknown }

/**
 * Calls `onReady` each time a newer worker takes over a page that was already
 * being served by one. The very first install does not count: nothing is stale.
 */
export function watchForUpdate(sw: WorkerContainer, onReady: () => void): () => void {
  let served = !!sw.controller;
  const on = () => {
    if (served) onReady();
    served = true;
  };
  sw.addEventListener('controllerchange', on);
  return () => sw.removeEventListener('controllerchange', on);
}

const RECHECK_MS = 60 * 60_000;

/** Ask the browser to look for a new release when the app comes back to the front, at most once an hour. */
export function recheckWhenVisible(reg: { update(): Promise<unknown> }, doc: Document = document, now: () => number = Date.now): () => void {
  let last = now();
  const on = () => {
    if (doc.visibilityState !== 'visible' || now() - last < RECHECK_MS) return;
    last = now();
    void reg.update().catch(() => {});
  };
  doc.addEventListener('visibilitychange', on);
  return () => doc.removeEventListener('visibilitychange', on);
}

/** Whether this build uses the offline worker at all (the Android app ships its files inside the APK). */
export const usesOfflineWorker = () => 'serviceWorker' in navigator && import.meta.env.PROD && !Capacitor.isNativePlatform();

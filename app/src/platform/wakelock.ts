import { Capacitor, registerPlugin } from '@capacitor/core';

/** Native screen-on switch in the Android app (android/.../KeepAwakePlugin.java). */
const NativeKeepAwake = registerPlugin<{ keepAwake(): Promise<void>; allowSleep(): Promise<void> }>('KeepAwake');

/** Keeps the screen on during Night mode; re-acquired when the page becomes visible again. */
export function keepAwake(): () => void {
  if (Capacitor.isNativePlatform()) {
    void NativeKeepAwake.keepAwake().catch(() => undefined);
    return () => { void NativeKeepAwake.allowSleep().catch(() => undefined); };
  }
  let lock: { release: () => Promise<void> } | null = null;
  let active = true;
  const acquire = async () => {
    try {
      const wl = (navigator as unknown as { wakeLock?: { request: (t: 'screen') => Promise<{ release: () => Promise<void> }> } }).wakeLock;
      if (wl && active && document.visibilityState === 'visible') lock = await wl.request('screen');
    } catch {
      /* not supported or denied — Night mode still works while the screen stays on */
    }
  };
  const onVis = () => { if (document.visibilityState === 'visible') void acquire(); };
  document.addEventListener('visibilitychange', onVis);
  void acquire();
  return () => {
    active = false;
    document.removeEventListener('visibilitychange', onVis);
    void lock?.release();
  };
}

export const wakeLockSupported = () => Capacitor.isNativePlatform() || 'wakeLock' in navigator;

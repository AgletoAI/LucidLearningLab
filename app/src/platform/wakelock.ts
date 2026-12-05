/** Keeps the screen on during Night mode; re-acquired when the page becomes visible again. */
export function keepAwake(): () => void {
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

export const wakeLockSupported = () => 'wakeLock' in navigator;

import { Capacitor } from '@capacitor/core';
import { render } from 'preact';
import { App } from './app';
import { requestPersistence } from './platform/backup';
import { Store, StoreContext } from './store';
import './styles.css';

async function boot() {
  const store = await Store.load();
  render(
    <StoreContext.Provider value={store}>
      <App />
    </StoreContext.Provider>,
    document.getElementById('app')!,
  );
  // The Android app ships its files inside the APK, so only the web version needs the offline worker.
  if ('serviceWorker' in navigator && import.meta.env.PROD && !Capacitor.isNativePlatform()) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }
  // Ask the browser not to evict the journal under storage pressure.
  void requestPersistence();
}

boot().catch((e) => {
  document.getElementById('app')!.innerHTML =
    `<div style="padding:24px;font-family:system-ui">Could not open on-device storage: ${String(e)}.<br/>Private browsing modes can block it.</div>`;
});

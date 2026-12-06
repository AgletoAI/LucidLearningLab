import { render } from 'preact';
import { App } from './app';
import { requestPersistence } from './platform/backup';
import { recheckWhenVisible, usesOfflineWorker } from './platform/update';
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
  if (usesOfflineWorker()) {
    navigator.serviceWorker.register('./sw.js').then((reg) => recheckWhenVisible(reg)).catch(() => {});
  }
  // Ask the browser not to evict the journal under storage pressure.
  void requestPersistence();
}

boot().catch((e) => {
  document.getElementById('app')!.innerHTML =
    `<div style="padding:24px;font-family:system-ui">Could not open on-device storage: ${String(e)}.<br/>Private browsing modes can block it.</div>`;
});

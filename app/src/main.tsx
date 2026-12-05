import { render } from 'preact';
import { App } from './app';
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
  if ('serviceWorker' in navigator && import.meta.env.PROD && location.protocol !== 'capacitor:') {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }
}

boot().catch((e) => {
  document.getElementById('app')!.innerHTML =
    `<div style="padding:24px;font-family:system-ui">Could not open on-device storage: ${String(e)}.<br/>Private browsing modes can block it.</div>`;
});

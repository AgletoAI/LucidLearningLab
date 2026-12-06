import { useContext, useEffect, useState } from 'preact/hooks';
import { isNativeApp, listenForTaps, readNapSession, readNightOverride, ringingAlarm, startInAppReminders, syncNative, type Planned } from './platform/notify';
import { usesOfflineWorker, watchForUpdate } from './platform/update';
import { Icon, type IconName } from './ui/icons';
import { StoreContext, useStore } from './store';
import { Capture } from './screens/Capture';
import { Journal } from './screens/Journal';
import { Learn } from './screens/Learn';
import { Nap } from './screens/Nap';
import { Night } from './screens/Night';
import { Onboarding } from './screens/Onboarding';
import { Progress } from './screens/Progress';
import { RealityCheck } from './screens/RealityCheck';
import { Review } from './screens/Review';
import { SafetyCheckScreen } from './screens/SafetyCheck';
import { Settings } from './screens/Settings';
import { Today } from './screens/Today';

export function useRoute(): string[] {
  const read = () => (location.hash.replace(/^#\/?/, '') || 'today').split('/');
  const [route, setRoute] = useState(read);
  useEffect(() => {
    const on = () => { setRoute(read()); window.scrollTo(0, 0); };
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  return route;
}

export const go = (path: string) => { location.hash = `#/${path}`; };

const NAV: readonly (readonly [string, IconName, string])[] = [
  ['today', 'today', 'Today'],
  ['journal', 'journal', 'Journal'],
  ['night', 'night', 'Night'],
  ['learn', 'learn', 'Learn'],
  ['progress', 'progress', 'Progress'],
];

export function App() {
  const [data] = useStore();
  const store = useContext(StoreContext)!;
  const route = useRoute();
  const [toast, setToast] = useState<Planned | null>(null);
  const [update, setUpdate] = useState(false);

  useEffect(() => { void syncNative(data); }, [data.profile, data.state, data.nights.length, data.dreams.length]);
  useEffect(() => startInAppReminders(() => store.data, (p) => setToast(p)), []);
  useEffect(() => listenForTaps(), []);
  useEffect(() => (usesOfflineWorker() ? watchForUpdate(navigator.serviceWorker, () => setUpdate(true)) : undefined), []);
  // Android: opened (or brought back) while a wake-up alarm is ringing: go to the alarm screen.
  useEffect(() => {
    if (!isNativeApp()) return;
    const check = () => {
      if (document.visibilityState !== 'visible' || !store.data.profile) return;
      if (location.hash !== '#/night' && ringingAlarm(store.data, new Date(), readNightOverride())) location.hash = '#/night';
      const nap = readNapSession();
      if (nap?.stage === 'napping' && nap.napAlarmAt && Date.now() >= nap.napAlarmAt && location.hash !== '#/nap') location.hash = '#/nap';
    };
    check();
    document.addEventListener('visibilitychange', check);
    return () => document.removeEventListener('visibilitychange', check);
  }, []);
  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast(null), 15000);
    return () => window.clearTimeout(id);
  }, [toast]);

  if (!data.profile) return <div class="app"><Onboarding /></div>;

  const [page, arg] = route;
  let view;
  switch (page) {
    case 'journal': view = <Journal />; break;
    case 'capture': view = <Capture id={arg ?? null} />; break;
    case 'night': return <Night />;
    case 'nap': return <Nap />;
    case 'learn': view = <Learn id={arg ?? null} />; break;
    case 'progress': view = <Progress />; break;
    case 'settings': view = <Settings />; break;
    case 'check': view = <RealityCheck />; break;
    case 'review': view = <Review />; break;
    case 'safety-check': view = <SafetyCheckScreen />; break;
    default: view = <Today />;
  }

  // Offer the reload only where nothing is half-typed (never on Capture, the checks or Night mode).
  const showUpdate = update && ['today', 'journal', 'learn', 'progress', 'settings'].includes(page);
  return (
    <>
      <div class="app">
        {showUpdate && (
          <div class="update-note" role="status">
            <span>A new version of the app is ready.</span>
            <button class="btn primary" onClick={() => location.reload()}>Reload</button>
          </div>
        )}
        {view}
      </div>
      {toast && (
        <a class="toast" href={toast.url} onClick={() => setToast(null)}>
          <b>{toast.title}</b>
          <div class="small">{toast.body}</div>
        </a>
      )}
      <nav class="nav" aria-label="Main">
        {NAV.map(([path, ico, label]) => (
          <a key={path} href={`#/${path}`} aria-current={page === path || (path === 'today' && !NAV.some((n) => n[0] === page)) ? 'page' : undefined}>
            <Icon name={ico} />{label}
          </a>
        ))}
      </nav>
    </>
  );
}

export function TopBar(p: { title: string; back?: string }) {
  return (
    <header class="topbar">
      <div class="row">
        {p.back && <a class="icon-btn" href={`#/${p.back}`} aria-label="Back"><Icon name="back" /></a>}
        <h1>{p.title}</h1>
      </div>
      <a class="icon-btn" href="#/settings" aria-label="Settings"><Icon name="settings" /></a>
    </header>
  );
}

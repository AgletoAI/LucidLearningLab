/**
 * Opt-in morning nap session (research/04 "Naps": Grade B lab, C home).
 * Stay up about an hour after waking (LaBerge, Phillips & Levitan 1994), then
 * do the technique and nap. The alarm is capped at 90 minutes so the nap
 * doesn't eat into the night's sleep.
 */
import { Icon } from '../ui/icons';
import { useEffect, useRef, useState } from 'preact/hooks';
import { go } from '../app';
import { startAlarm, unlockAudio } from '../audio/tones';
import { mildScript, ssildScript } from '../content/scripts';
import { chooseTechnique, dreamsigns, RULES } from '../engine/protocol';
import { clockOf, dateKey } from '../engine/time';
import { NAP_KEY, readNapSession, syncNative, type NapSession } from '../platform/notify';
import { releaseRinging, stopRinging } from '../platform/reliability';
import { keepAwake } from '../platform/wakelock';
import { useStore } from '../store';
import { Guided } from './Night';

const fmt = (t: number) => { const d = new Date(t); return clockOf(d.getHours() * 60 + d.getMinutes()); };

function useClock(ms = 1000) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => { const id = window.setInterval(() => setNow(Date.now()), ms); return () => window.clearInterval(id); }, [ms]);
  return now;
}

export function Nap() {
  const [data, store] = useStore();
  const p = data.profile!;
  const today = dateKey(new Date());
  const technique = chooseTechnique(data, today);
  const [s, setS] = useState<NapSession>(() => {
    const existing = readNapSession();
    return existing && existing.date === today ? existing : { date: today, stage: 'up', upStartedAt: Date.now(), napAlarmAt: null };
  });
  const update = (patch: Partial<NapSession>) => setS((prev) => {
    const n = { ...prev, ...patch };
    localStorage.setItem(NAP_KEY, JSON.stringify(n));
    return n;
  });
  // Save the session as soon as it starts, and keep the system alarm in step.
  useEffect(() => { localStorage.setItem(NAP_KEY, JSON.stringify(s)); }, []);
  useEffect(() => { void syncNative(store.data); }, [s.stage, s.napAlarmAt]);
  useEffect(() => (s.stage === 'napping' || s.stage === 'guiding' || s.stage === 'alarm' ? keepAwake() : undefined), [s.stage]);
  const end = (toCapture: boolean) => {
    localStorage.removeItem(NAP_KEY);
    void syncNative(store.data);
    go(toCapture ? 'capture' : 'today');
  };
  const startNap = () => update({ stage: 'napping', napAlarmAt: Date.now() + RULES.napMaxMinutes * 60_000 });

  switch (s.stage) {
    case 'up': return <StayUp s={s} technique={technique} signs={dreamsigns(data.dreams).slice(0, 5).map((x) => x.tag)}
      onReady={() => update({ stage: 'technique' })} onCancel={() => end(false)} />;
    case 'technique': return (
      <div class="night">
        <h2>Lie down for your nap</h2>
        <p class="small">The alarm will go {RULES.napMaxMinutes} minutes after you start, so the nap doesn't cut into tonight's sleep.</p>
        <button class="btn big primary" style="max-width:420px" onClick={() => { unlockAudio(); update({ stage: 'guiding' }); }}>
          Start guided {technique.toUpperCase()}
        </button>
        <button class="btn ghost" style="margin-top:8px" onClick={() => { unlockAudio(); startNap(); }}>I'll do it on my own</button>
      </div>
    );
    case 'guiding': return (
      <Guided p={p} title={technique.toUpperCase()}
        steps={technique === 'mild' ? mildScript(dreamsigns(data.dreams)[0]?.tag ?? null, p.lucidGoal, p.noImagery) : ssildScript()}
        onDone={startNap} />
    );
    case 'napping': return <Napping s={s} onDue={() => update({ stage: 'alarm' })} onEnd={() => end(true)} />;
    default: return <NapAlarm onUp={() => end(true)} />;
  }
}

function StayUp(p: { s: NapSession; technique: string; signs: string[]; onReady: () => void; onCancel: () => void }) {
  const now = useClock(1000);
  const left = Math.max(0, Math.round((p.s.upStartedAt + RULES.napUpMinutes * 60_000 - now) / 1000));
  return (
    <div class="app">
      <div class="row spread"><button class="icon-btn" onClick={p.onCancel} aria-label="Cancel"><Icon name="back" /></button><b>Morning nap</b><span /></div>
      <section class="card">
        <h2>{left > 0 ? `Stay up: ${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}` : 'Ready for your nap'}</h2>
        <p class="small">In an early report from the Lucidity Institute, about an hour awake before a morning nap made lucid dreams more likely. Lab studies of morning naps have worked too; at home the evidence is weaker.</p>
        <ul class="small">
          <li>Be up and about: breakfast, light, reading about lucid dreaming.</li>
          <li>Re-read last night's dream; look for the odd moments.</li>
          {p.signs.length > 0 && <li>Your dreamsigns: {p.signs.join(', ')}</li>}
          <li>Then: {p.technique.toUpperCase()} as you fall asleep.</li>
        </ul>
      </section>
      <button class={`btn big block ${left === 0 ? 'primary' : ''}`} onClick={p.onReady}>{left > 0 ? 'Nap now anyway' : 'Start my nap'}</button>
      <p class="small muted">Offered in the morning only, and capped at {RULES.napMaxMinutes} minutes, to protect tonight's sleep.</p>
    </div>
  );
}

function Napping(p: { s: NapSession; onDue: () => void; onEnd: () => void }) {
  const now = useClock(5000);
  useEffect(() => { if (p.s.napAlarmAt && now >= p.s.napAlarmAt) p.onDue(); }, [now]);
  return (
    <div class="night">
      <div class="clock">{fmt(now)}</div>
      <p class="small muted">Alarm at {p.s.napAlarmAt ? fmt(p.s.napAlarmAt) : '…'}. Sleep well.</p>
      <div style="height:30vh" />
      <button class="btn ghost" onClick={p.onEnd}>I'm awake: record a dream</button>
    </div>
  );
}

function NapAlarm(p: { onUp: () => void }) {
  const stop = useRef<() => void>(() => {});
  useEffect(() => {
    stop.current = startAlarm();
    // Same hand-off as Night mode: silence the Android alarm only while this is on screen.
    const onVis = () => { void (document.visibilityState === 'visible' ? stopRinging() : releaseRinging()); };
    onVis();
    document.addEventListener('visibilitychange', onVis);
    return () => { document.removeEventListener('visibilitychange', onVis); stop.current(); };
  }, []);
  return (
    <div class="night alarm">
      <h2>Nap over</h2>
      <p class="small">Before you move: replay the dream.</p>
      <button class="btn big primary" style="max-width:420px" onClick={() => { stop.current(); p.onUp(); }}>I'm up: record it</button>
    </div>
  );
}

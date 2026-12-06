/**
 * Night mode: the whole night in one place.
 * evening → (cue training) → sleeping → alarm → capture → wake period → technique → sleeping (+ cues) → morning
 *
 * The session is saved to localStorage (on this device) so a reload at 4 a.m.
 * resumes where it left off.
 */
import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { go } from '../app';
import { playBlob, runGuide, speakQuietly, voiceAvailable, type GuideHandle, type Step } from '../audio/speech';
import { breathTick, chime, lucidityCue, senseTone, startAlarm, unlockAudio } from '../audio/tones';
import { loadAudio } from '../db';
import { CUE_TRAINING_ROUNDS, mildScript, realityCueScript, scriptSeconds, seedPromptText, seedTail, ssildScript } from '../content/scripts';
import { alarmFromStart, remCueTimes, nextCueVolume, nextSeedPrompt, seedSuggestions, captureDays, dreamsigns, isShortOffset, longWakeDeadline, planNight } from '../engine/protocol';
import { clockOf, dateKey, tonightKey } from '../engine/time';
import { isNativeApp, ringingAlarm, syncNative } from '../platform/notify';
import { releaseRinging, stopRinging } from '../platform/reliability';
import { keepAwake, wakeLockSupported } from '../platform/wakelock';
import { useStore, type Store } from '../store';
import type { Data, NightLog, Profile, Technique } from '../types';
import { HoldButton, ProgressBar } from '../ui/kit';
import { Icon } from '../ui/icons';
import { DreamForm } from './Capture';

type Stage = 'evening' | 'cue-training' | 'practice' | 'breathing' | 'sleeping' | 'alarm' | 'capture' | 'wake' | 'technique' | 'guiding' | 'morning';

interface Session {
  night: string;
  stage: Stage;
  wbtb: boolean;
  technique: Technique;
  cue: boolean;
  alarmAt: number | null;
  startedAt: number;
  wakeStartedAt: number | null;
  backToBedAt: number | null;
  wakeMinutes: number;
  /** Nights without a wake-up: when to play sound cues (epoch ms), and how many have played. */
  cueTimes?: number[];
  cuesPlayed?: number;
  /** Tonight's dream seed (a theme to incubate) and how many sleep-onset prompts have played. */
  seed?: string;
  seedPlayed?: number;
  /** Used the slow-breathing aid tonight. */
  assist?: boolean;
}

const KEY = 'lll-night-session';
const loadSession = (): Session | null => {
  try { return JSON.parse(localStorage.getItem(KEY) ?? 'null'); } catch { return null; }
};
const saveSession = (s: Session | null) => (s ? localStorage.setItem(KEY, JSON.stringify(s)) : localStorage.removeItem(KEY));

const fmt = (t: number) => { const d = new Date(t); return clockOf(d.getHours() * 60 + d.getMinutes()); };

function useClock(ms = 1000) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => { const id = window.setInterval(() => setNow(Date.now()), ms); return () => window.clearInterval(id); }, [ms]);
  return now;
}

/** Everything a stage needs. Stages are module-level components so they keep their state between renders. */
interface Ctx {
  s: Session;
  update: (patch: Partial<Session>) => void;
  logNight: (patch: Partial<NightLog>) => Promise<void>;
  startSleeping: () => void;
  end: (toCapture: boolean) => void;
  data: Data;
  p: Profile;
  reason: string;
  store: Store;
}

/** A false awakening is a dream of waking up; checking on every awakening is the standard advice (research/13, grade D). */
const FALSE_AWAKENING_CHECK = 'Quick check, in case this is a false awakening: pinch your nose and try to breathe in. If air passes, you are dreaming.';

export function Night() {
  const [data, store] = useStore();
  const p = data.profile!;
  const tonight = tonightKey(new Date(), p.waketime);
  const plan = planNight(data, tonight);
  const [s, setS] = useState<Session>(() => {
    const loaded = loadSession();
    const existing = loaded && Date.now() - loaded.startedAt < 16 * 3600_000 ? loaded : null;
    // Android: opened at alarm time without Night mode running (from the system
    // alarm): go straight to the alarm screen. In a browser no alarm rang, so
    // there's nothing to hand over to.
    const ringing = isNativeApp() && (!existing || existing.stage === 'evening') ? ringingAlarm(data, new Date(), existing) : null;
    if (ringing) {
      const n: Session = {
        night: tonight, stage: 'alarm', wbtb: true, technique: plan.technique, cue: false, alarmAt: ringing.getTime(),
        startedAt: existing?.startedAt ?? Date.now(), wakeStartedAt: null, backToBedAt: null, wakeMinutes: plan.wakeMinutes,
      };
      saveSession(n);
      return n;
    }
    return existing ?? {
      night: tonight, stage: 'evening', wbtb: plan.wbtb, technique: plan.technique, cue: plan.cue,
      alarmAt: null, startedAt: Date.now(), wakeStartedAt: null, backToBedAt: null, wakeMinutes: plan.wakeMinutes,
    };
  });
  const update = (patch: Partial<Session>) => setS((prev) => { const n = { ...prev, ...patch }; saveSession(n); return n; });

  // Native app: move the system alarm to the real lights-out time, and cancel
  // the repeat nags once the alarm has been dealt with.
  useEffect(() => { void syncNative(store.data); }, [s.stage, s.alarmAt, s.wbtb]);

  // Keep the screen on for every stage after the evening routine.
  const awake = s.stage !== 'evening';
  useEffect(() => (awake ? keepAwake() : undefined), [awake]);

  const logNight = (patch: Partial<NightLog>) => {
    const prev = store.data.nights.find((n) => n.date === s.night);
    return store.saveNight({
      date: s.night, wbtbPlanned: s.wbtb, wbtbDone: false, skippedReason: null,
      alarmAt: s.alarmAt ? new Date(s.alarmAt).toISOString() : null,
      wakeMinutesPlanned: s.wakeMinutes, wakeMinutesActual: null, technique: s.wbtb ? s.technique : null, cue: s.cue,
      seed: s.seed ?? null, onsetAssist: !!s.assist,
      fellAsleepMin: null, ...prev, ...patch,
    });
  };

  const startSleeping = () => {
    const start = new Date();
    // No wake-up tonight: cues go in the estimated late-night REM periods instead.
    const remCues = () => (s.cue ? { cueTimes: remCueTimes(p, start).map((d) => d.getTime()), cuesPlayed: 0 } : {});
    if (!s.wbtb) { update({ stage: 'sleeping', startedAt: start.getTime(), ...remCues() }); return; }
    const alarm = alarmFromStart(p, start, s.wakeMinutes);
    if (!alarm) {
      void logNight({ skippedReason: 'Went to bed too late for a wake-up' });
      update({ stage: 'sleeping', wbtb: false, alarmAt: null, startedAt: start.getTime(), ...remCues() });
      return;
    }
    void logNight({ alarmAt: alarm.toISOString() });
    update({ stage: 'sleeping', alarmAt: alarm.getTime(), startedAt: start.getTime() });
  };

  const end = (toCapture: boolean) => { saveSession(null); void syncNative(store.data); go(toCapture ? 'capture' : 'today'); };
  const c: Ctx = { s, update, logNight, startSleeping, end, data, p, reason: plan.reason, store };

  switch (s.stage) {
    case 'evening': return <Evening c={c} />;
    case 'cue-training': return <Guided p={p} steps={realityCueScript()} title="Reality-check cue training" onDone={startSleeping} />;
    case 'practice': return (
      // Bedtime familiarisation (protocol Phase 1): learn SSILD before it matters at 4 a.m.
      <Guided p={p} title="SSILD practice" steps={ssildScript()}
        onDone={() => {
          void store.setState({ bedtimePractices: (data.state.bedtimePractices ?? 0) + 1 });
          update({ stage: 'sleeping' });
        }} />
    );
    case 'breathing': return <Breathing c={c} />;
    case 'sleeping': return <Sleeping c={c} />;
    case 'alarm': return <Alarm c={c} />;
    case 'capture': return <NightCapture c={c} />;
    case 'wake': return <WakePeriod c={c} />;
    case 'technique': return <TechniqueIntro c={c} />;
    case 'guiding': return (
      <Guided p={p} title={s.technique.toUpperCase()}
        steps={[
          ...(s.technique === 'mild' ? mildScript(dreamsigns(data.dreams)[0]?.tag ?? null, p.lucidGoal, p.noImagery) : ssildScript()),
          ...seedTail(s.seed, p.noImagery),
        ]}
        onDone={() => update({ stage: 'sleeping', alarmAt: null })} />
    );
    default: return <Morning c={c} />;
  }
}

// ------------------------------------------------------------------ stages ---

function Evening({ c }: { c: { s: Session; data: Data; p: Profile; reason: string; update: Ctx['update']; startSleeping: () => void } }) {
  const { s, data, p } = c;
  const [intent, setIntent] = useState(false);
  // Open if a seed is set, or the user has used seeds before; read once so it never closes while they type.
  const [seedOpen] = useState(() => !!s.seed || data.nights.some((n) => !!n.seed));
  const alarmPreview = s.wbtb ? alarmFromStart(p, new Date(), s.wakeMinutes) : null;
  const signs = dreamsigns(data.dreams).slice(0, 5).map((x) => x.tag);
  const seedIdeas = useMemo(() => seedSuggestions(data.dreams), [data.dreams.length]);
  return (
    <div class="app">
      <div class="row spread">
        <a class="icon-btn" href="#/today" onClick={() => saveSession(null)} aria-label="Back"><Icon name="back" /></a><b>Evening routine</b><span />
      </div>
      <section class="card">
        <h2>{s.wbtb ? 'Tonight: wake-up session' : 'Tonight: sleep through'}</h2>
        <p class="small">{c.reason}</p>
        {s.wbtb && (
          <p class="small muted">
            {alarmPreview
              ? <>If you turn the lights out now, the alarm will go at about <b>{fmt(alarmPreview.getTime())}</b>, then {s.wakeMinutes} min awake and guided <b>{s.technique.toUpperCase()}</b>.</>
              : <>It's now too late for a full wake-up session before your wake time. Night mode will let you sleep through.</>}
          </p>
        )}
        {alarmPreview && isShortOffset(p, new Date(), alarmPreview) && (() => {
          const by = longWakeDeadline(p, s.night, s.wakeMinutes);
          return (
            <p class="small"><b>Tip:</b> {by.getTime() > Date.now() ? 'Lights out by' : 'Next time, lights out by'} <b>{fmt(by.getTime())}</b> to get
              the later (6 h) wake-up. An earlier wake-up did worse in a sleep-lab comparison.</p>
          );
        })()}
      </section>
      <section class="card">
        <h2>1 · Set your intention</h2>
        <p class="quote">"Tonight I will remember my dreams{data.state.phase !== 'foundation' ? ', and I will notice when I\'m dreaming' : ''}."</p>
        <p class="small muted">{p.plans.evening}</p>
        {signs.length > 0 && <p class="small">Watch for your dreamsigns: <b>{signs.join(', ')}</b></p>}
        <p class="small muted">You're safe, and your body knows how to sleep. If you wake, you'll settle back easily.</p>
        <details class="more">
          <summary class="small summary">Why a calm thought?</summary>
          <p class="small muted">A recent sleep-science hypothesis: what you think about before bed keeps running quietly in sleep, so choose a calm thought.</p>
        </details>
        <details class="more" open={seedOpen}>
          <summary class="small summary"><b>Dream seed</b> (optional): a theme to expect in tonight's dream</summary>
          <div class="field" style="margin-top:12px">
            <input value={s.seed ?? ''} maxLength={40} placeholder="e.g. my old school" aria-label="Dream seed"
              onInput={(e) => c.update({ seed: (e.target as HTMLInputElement).value })} />
            {seedIdeas.length > 0 && (
              <div class="chips" style="margin-top:6px">
                {seedIdeas.map((t) => <button type="button" class="chip" key={t} aria-pressed={s.seed === t} onClick={() => c.update({ seed: s.seed === t ? '' : t })}>{t}</button>)}
              </div>
            )}
            {s.seed?.trim() && (
              <p class="small muted" style="margin-top:6px">
                {s.wbtb
                  ? `After your wake-up, a soft voice will remind you of it as you fall back asleep. If "${s.seed.trim()}" turns up in a dream, that is your cue to check.`
                  : `Hold ${p.noImagery ? 'the idea' : 'a picture'} of "${s.seed.trim()}" as you fall asleep. If it turns up in a dream, that is your cue to check.`}
              </p>
            )}
          </div>
        </details>
        <button class={`btn block ${intent ? '' : 'primary'}`} style="margin-top:12px" onClick={() => setIntent(true)}>{intent ? '✓ Intention set' : 'I\'ve said it and meant it'}</button>
      </section>
      <section class="card">
        <h2>2 · Set up your phone</h2>
        <ul class="small">
          <li>Plug it in, within reach of your bed.</li>
          <li>Volume up; let this app through Do Not Disturb.</li>
          {!isNativeApp() && (
            <li><b>Leave this app open.</b> Night mode keeps the screen on (black and dim) so it can wake you.
              {!wakeLockSupported() && ' Your browser can\'t keep the screen on by itself, so set the screen timeout to "never" tonight.'}</li>
          )}
          {!isNativeApp() && s.wbtb && <li>On iPhone, also set a backup phone alarm for the time above.</li>}
        </ul>
      </section>
      <div class="stack">
        {s.cue && (
          <button class="btn big primary" disabled={!intent} onClick={() => { unlockAudio(); c.update({ stage: 'cue-training' }); }}>
            3 · Reality-check cue training ({CUE_TRAINING_ROUNDS} rounds, ~{Math.round(scriptSeconds(realityCueScript()) / 60)} min), then sleep
          </button>
        )}
        {!s.wbtb && (
          <button class={`btn big ${!s.cue && (data.state.bedtimePractices ?? 0) === 0 ? 'primary' : ''}`} disabled={!intent}
            onClick={() => { unlockAudio(); c.startSleeping(); c.update({ stage: 'practice' }); }}>
            Lights out with guided SSILD{(data.state.bedtimePractices ?? 0) === 0 ? ' (recommended once)' : ''}
          </button>
        )}
        <button class={`btn big ${s.cue || (!s.wbtb && (data.state.bedtimePractices ?? 0) === 0) ? '' : 'primary'}`} disabled={!intent} onClick={() => { unlockAudio(); c.startSleeping(); }}>
          Lights out — start Night mode
        </button>
        {!s.wbtb && <p class="small muted">Practising SSILD as you fall asleep makes it familiar for wake-up nights, when it counts. It takes about {Math.round(scriptSeconds(ssildScript()) / 60)} minutes and you can stop anytime.</p>}
        {!intent && <p class="small muted center">Set your intention first.</p>}
      </div>
    </div>
  );
}

function Sleeping({ c }: { c: Ctx }) {
  const { s, p } = c;
  const now = useClock(1000);
  const minute = Math.floor(now / 60000);

  // Fire the wake-up alarm.
  useEffect(() => {
    if (s.alarmAt && now >= s.alarmAt && !s.wakeStartedAt) c.update({ stage: 'alarm' });
  }, [now >= (s.alarmAt ?? Infinity)]);

  // TLR-lite (05-cue-technology). After a wake-up: soft cues every 7 min from
  // 20 to 80 min after going back to bed. Other nights: the planned REM cues.
  useEffect(() => {
    if (!s.cue) return;
    if (s.backToBedAt) {
      const elapsed = Math.floor((Date.now() - s.backToBedAt) / 60000);
      if (elapsed >= 20 && elapsed <= 80 && (elapsed - 20) % 7 === 0) lucidityCue(p.cue.volume * 0.5);
      return;
    }
    const times = s.cueTimes ?? [];
    let k = s.cuesPlayed ?? 0;
    // Play a due cue only if it's fresh; skip any missed (e.g. the phone slept).
    while (k < times.length && now >= times[k]) {
      if (now - times[k] < 3 * 60_000) lucidityCue(p.cue.volume * 0.5);
      k++;
    }
    if (k !== (s.cuesPlayed ?? 0)) c.update({ cuesPlayed: k });
  }, [minute]);

  // Dream-seed prompts around sleep onset after the wake-up (research/12): the
  // user's own recorded voice if they made one, else an on-device voice. A few
  // soft prompts, then silence, so they never keep anyone awake.
  useEffect(() => {
    if (!s.backToBedAt || !(s.seed?.trim() || p.ownVoiceId) || p.seedPrompts === false) return;
    const next = nextSeedPrompt((Date.now() - s.backToBedAt) / 60000, s.seedPlayed ?? 0);
    if (next.play) {
      const volume = Math.max(0.1, p.cue.volume * 0.6);
      void (async () => {
        const own = p.ownVoiceId ? await loadAudio(p.ownVoiceId) : null;
        if (own) playBlob(own, volume);
        else if (s.seed?.trim()) speakQuietly(seedPromptText(s.seed), p.voiceURI, volume);
      })();
    }
    if (next.played !== (s.seedPlayed ?? 0)) c.update({ seedPlayed: next.played });
  }, [minute]);

  const after = s.backToBedAt !== null;
  const remCues = !after && !s.alarmAt && s.cue && (s.cueTimes?.length ?? 0) > 0;
  return (
    <div class="night">
      <div class="clock">{fmt(now)}</div>
      <p class="muted">
        {s.alarmAt ? `Wake-up at ${fmt(s.alarmAt)}`
          : after ? (s.cue ? 'Soft sound cues will play. When you hear one, pinch your nose and ask how you got here.' : 'Sleep well.')
          : remCues ? `Soft cues around ${fmt(s.cueTimes![0])} and ${fmt(s.cueTimes![s.cueTimes!.length - 1])}. When you hear one, pinch your nose and ask how you got here.`
          : 'Sleep well. Capture your dreams when you wake.'}
      </p>
      <div style="height:30vh" />
      <div class="stack" style="width:100%;max-width:420px">
        {after && (
          <button class="btn ghost" onClick={() => { unlockAudio(); c.update({ stage: 'breathing', assist: true }); }}>
            Still awake? Slow breathing
          </button>
        )}
        <HoldButton seconds={2} class="block" onDone={() => {
          if (s.wbtb || s.backToBedAt) void c.logNight({ wbtbDone: !!s.backToBedAt });
          c.update({ stage: 'morning' });
        }}>Hold: I'm up for the day</HoldButton>
      </div>
    </div>
  );
}

/**
 * Back-to-sleep aid. Falling asleep quickly after the technique is the
 * strongest success predictor (ILDIS), and slow paced breathing is a standard,
 * evidence-based way to settle (research/12). About 6 breaths a minute:
 * 4 s in, 6 s out, a soft low tick at each change, eyes closed.
 */
const BREATH_IN = 4;
const BREATH_OUT = 6;
const BREATH_MIN = 5;

function Breathing({ c }: { c: Ctx }) {
  const { p } = c;
  const [phase, setPhase] = useState<'in' | 'out'>('in');
  const [left, setLeft] = useState(BREATH_MIN * 60);
  useEffect(() => {
    let alive = true;
    let timer = 0;
    const vol = Math.max(0.03, p.cue.volume * 0.15);
    const run = (ph: 'in' | 'out') => {
      if (!alive) return;
      setPhase(ph);
      breathTick(ph === 'in', vol);
      timer = window.setTimeout(() => run(ph === 'in' ? 'out' : 'in'), (ph === 'in' ? BREATH_IN : BREATH_OUT) * 1000);
    };
    run('in');
    const tick = window.setInterval(() => setLeft((x) => Math.max(0, x - 1)), 1000);
    return () => { alive = false; window.clearTimeout(timer); window.clearInterval(tick); };
  }, []);
  useEffect(() => { if (left === 0) back(); }, [left === 0]);
  const back = () => { void c.logNight({ onsetAssist: true }); c.update({ stage: 'sleeping' }); };
  return (
    <div class="night">
      <p class="muted small">Slow breathing</p>
      <div class="breath" aria-hidden="true" style={`width:56vmin;height:56vmin;max-width:240px;max-height:240px;border-radius:50%;background:radial-gradient(circle,rgba(179,38,45,.45),rgba(179,38,45,.1));transform:scale(${phase === 'in' ? 1 : 0.55});transition:transform ${phase === 'in' ? BREATH_IN : BREATH_OUT}s ease-in-out`} />
      <p style="opacity:.6">{phase === 'in' ? 'Breathe in…' : 'Slowly out…'}</p>
      <p class="small muted" style="max-width:320px">Eyes closed is fine. Let thoughts drift. You can hold your dream seed lightly, or nothing at all.</p>
      <button class="btn ghost" onClick={back}>Back to sleep</button>
    </div>
  );
}

const ALARM_PHRASE = 'awake and aware';

function Alarm({ c }: { c: Ctx }) {
  const { p } = c;
  const now = useClock(1000);
  const stop = useRef<() => void>(() => {});
  const [phrase, setPhrase] = useState('');
  const [answer, setAnswer] = useState('');
  const sum = useMemo(() => ({ a: 12 + Math.floor(Math.random() * 40), b: 11 + Math.floor(Math.random() * 40) }), []);
  useEffect(() => {
    stop.current = startAlarm();
    // Android: the ringing notification hands over to this screen, but only
    // while it is really on screen. If it's hidden (screen off, app in the
    // background) the in-app sound may not play, so the system alarm keeps going.
    const onVis = () => { void (document.visibilityState === 'visible' ? stopRinging() : releaseRinging()); };
    onVis();
    document.addEventListener('visibilitychange', onVis);
    return () => { document.removeEventListener('visibilitychange', onVis); stop.current(); };
  }, []);

  const ok = p.commitment === 1
    || (phrase.trim().toLowerCase() === ALARM_PHRASE && (p.commitment === 2 || Number(answer) === sum.a + sum.b));
  const dismiss = () => { stop.current(); c.update({ stage: 'capture', wakeStartedAt: Date.now() }); };
  const skip = () => {
    stop.current();
    void c.logNight({ wbtbDone: false, skippedReason: 'Skipped at the alarm' });
    c.update({ stage: 'sleeping', alarmAt: null, wbtb: false, cue: false });
  };
  const hold = p.commitment === 3 ? 10 : 5;
  return (
    <div class="night alarm">
      <div class="clock">{fmt(now)}</div>
      <h2>Time for your wake-up session</h2>
      <p class="small">{p.plans.alarm}</p>
      <div class="stack" style="width:100%;max-width:420px">
        {p.commitment >= 2 && (
          <input type="text" autoComplete="off" autoCapitalize="none" aria-label="Type the phrase"
            placeholder={`Type: ${ALARM_PHRASE}`} value={phrase} onInput={(e) => setPhrase((e.target as HTMLInputElement).value)} />
        )}
        {p.commitment === 3 && (
          <input type="number" inputMode="numeric" aria-label="Solve the sum" placeholder={`${sum.a} + ${sum.b} = ?`} value={answer}
            onInput={(e) => setAnswer((e.target as HTMLInputElement).value)} />
        )}
        <button class="btn big primary" disabled={!ok} onClick={dismiss}>I'm up</button>
        {p.commitment === 1
          ? <button class="btn ghost" onClick={skip}>Skip tonight, back to sleep</button>
          : <HoldButton seconds={hold} class="block" onDone={skip}>Hold {hold}s to skip tonight</HoldButton>}
      </div>
    </div>
  );
}

function NightCapture({ c }: { c: Ctx }) {
  return (
    <div class="night" style="justify-content:flex-start">
      <h2 style="margin-top:0">Capture first</h2>
      <p class="small">Keep still a moment and replay the dream. Then record it — a voice note is fine.</p>
      <p class="small muted">{FALSE_AWAKENING_CHECK}</p>
      <div style="width:100%;max-width:560px;text-align:left">
        <DreamForm compact afterWbtb={false} onDone={() => c.update({ stage: 'wake' })} />
        <button class="btn block" style="margin-top:8px" onClick={() => c.update({ stage: 'wake' })}>No dream to record</button>
      </div>
    </div>
  );
}

function WakePeriod({ c }: { c: Ctx }) {
  const { s, p, data } = c;
  const now = useClock(1000);
  const started = s.wakeStartedAt ?? now;
  const left = Math.max(0, Math.round((started + s.wakeMinutes * 60000 - now) / 1000));
  const signs = dreamsigns(data.dreams).slice(0, 6).map((x) => x.tag);
  // A plain soft chime marks the end of the wake period; the lucidity cue sound is kept for reality checks only.
  useEffect(() => { if (left === 0) chime(0.12); }, [left === 0]);
  // Journal highlights to enjoy while up (temptation bundling, research/09):
  // tonight's and recent dreams first, then lucid ones.
  const highlights = useMemo(() => {
    const withText = data.dreams.filter((d) => d.text.trim().length > 0);
    const recent = [...withText].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 3);
    const lucid = withText.filter((d) => d.lucidity >= 1 && !recent.includes(d)).sort(() => Math.random() - 0.5);
    return [...recent, ...lucid];
  }, [data.dreams.length]);
  const [pick, setPick] = useState(0);
  const shown = highlights[pick % Math.max(1, highlights.length)];
  return (
    <div class="night">
      <div class="clock">{Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')}</div>
      <p>{left > 0 ? 'Stay up, gently. Dim light only.' : 'Time to go back to bed.'}</p>
      <section class="card small">
        <b>While you're up</b>
        <ul>
          {p.treat && <li>Enjoy your treat: {p.treat}</li>}
          {signs.length > 0 && <li>Review your dreamsigns: {signs.join(', ')}</li>}
          {!shown && <li>Re-read your last dream and look for the odd moments.</li>}
          <li>{p.lucidGoal?.trim() ? <>When you become lucid: the eye signal, then <b>{p.lucidGoal.trim()}</b>.</> : 'Decide what you\'ll do first when you become lucid (start with the eye signal).'}</li>
          {s.seed?.trim() && <li>Tonight's dream seed: <b>{s.seed.trim()}</b>. {p.noImagery ? 'Hold the idea lightly.' : 'Picture it.'}</li>}
          <li>{s.technique === 'mild' ? 'Tonight: MILD. Pick the dream you will replay.' : 'Tonight: SSILD. Sight, sound, body.'}</li>
        </ul>
      </section>
      {shown && (
        <section class="card small" style="max-width:420px;text-align:left">
          <b>{shown.lucidity >= 1 ? 'A lucid dream of yours' : 'From your journal'} · {shown.date}</b>
          <p style="white-space:pre-wrap;max-height:30vh;overflow:auto">{shown.text}</p>
          <p class="muted">Look for the odd moments: where could you have noticed it was a dream?</p>
          {highlights.length > 1 && <button class="btn" onClick={() => setPick(pick + 1)}>Another dream</button>}
        </section>
      )}
      <button class={`btn big ${left === 0 ? 'primary' : ''}`} style="max-width:420px" onClick={() => {
        void c.logNight({ wakeMinutesActual: Math.round((Date.now() - started) / 60000) });
        c.update({ stage: 'technique' });
      }}>Back to bed now</button>
    </div>
  );
}

function TechniqueIntro({ c }: { c: Ctx }) {
  const { s, p } = c;
  const [voice, setVoice] = useState<boolean | null>(null);
  useEffect(() => { void voiceAvailable(p.voiceURI).then(setVoice); }, []);
  const ssild = s.technique !== 'mild';
  return (
    <div class="night">
      <h2>Lie down, lights off</h2>
      <p class="small">Put the phone face-down next to you. The guide speaks quietly and the screen stays dim.</p>
      <p class="small muted">{s.technique === 'mild'
        ? 'MILD: replay the dream, find the odd moment, set the intention, imagine becoming lucid.'
        : 'SSILD: move your attention through sight, sound and body. Then let go.'} Drifting off part-way through is fine.</p>
      <p class="small muted" style="max-width:420px">
        {voice === null ? 'Checking for a voice on this device…'
          : voice ? 'You will hear it spoken, so you can keep your eyes closed. The text on screen is only a reference.'
          : 'This device has no voice installed, so the guide uses tones instead. Learn them now, then keep your eyes closed.'}
      </p>
      {voice === false && (
        <div class="row" style="max-width:420px;gap:8px;flex-wrap:wrap">
          {ssild ? (
            <>
              <button class="btn small" onClick={() => { unlockAudio(); senseTone('sight', 0.3); }}>Sight (rising pair)</button>
              <button class="btn small" onClick={() => { unlockAudio(); senseTone('sound', 0.3); }}>Sound (bell)</button>
              <button class="btn small" onClick={() => { unlockAudio(); senseTone('body', 0.3); }}>Body (low note)</button>
            </>
          ) : <p class="small muted">MILD is spoken. With no voice, a chime marks each step and the text is on screen: read it before you lie down.</p>}
        </div>
      )}
      <button class="btn big primary" style="max-width:420px" onClick={() => {
        unlockAudio();
        void c.logNight({ wbtbDone: true });
        c.update({ stage: 'guiding', backToBedAt: Date.now() });
      }}>Start guided {s.technique.toUpperCase()}</button>
      <button class="btn ghost" style="margin-top:8px" onClick={() => {
        void c.logNight({ wbtbDone: true });
        c.update({ stage: 'sleeping', backToBedAt: Date.now(), alarmAt: null });
      }}>I'll do it on my own</button>
    </div>
  );
}

export function Guided(gp: { p: Profile; steps: Step[]; title: string; onDone: () => void }) {
  const { p } = gp;
  const [i, setI] = useState(0);
  const handle = useRef<GuideHandle | null>(null);
  const [spoken, setSpoken] = useState<boolean | null>(null);
  useEffect(() => {
    let finished = false;
    const h = runGuide(gp.steps, {
      voiceURI: p.voiceURI,
      volume: 0.8,
      cueVolume: p.cue.volume,
      onStep: setI,
      onMode: setSpoken,
    });
    handle.current = h;
    void h.done.then(() => { if (!finished) { finished = true; gp.onDone(); } });
    return () => { finished = true; h.stop(); };
  }, []);
  // Keep the last spoken line on screen through pauses and chimes.
  let shown = '…';
  for (let k = i; k >= 0; k--) { const st = gp.steps[k]; if (st && 'say' in st) { shown = st.say; break; } }
  return (
    <div class="night">
      <p class="muted small">{gp.title}</p>
      {spoken === false && <p class="small muted" style="max-width:420px">No voice on this device: tones guide you. Rising pair = sight, bell = sound, low note = body.</p>}
      <p style="max-width:420px;opacity:.55">{shown}</p>
      <div style="width:min(420px,80vw);opacity:.4"><ProgressBar value={i + 1} max={gp.steps.length} /></div>
      <div style="height:20vh" />
      <button class="btn ghost" onClick={() => handle.current?.stop()}>Skip the rest</button>
    </div>
  );
}

function Morning({ c }: { c: Ctx }) {
  const { s, p } = c;
  const cued = s.cue && (s.backToBedAt !== null || (s.cuesPlayed ?? 0) > 0);
  const [answered, setAnswered] = useState<string | null>(null);
  const [seedAnswer, setSeedAnswer] = useState<boolean | null>(null);
  const seed = s.seed?.trim();
  // A measurable early win: did the seed you chose show up? (research/12)
  const answerSeed = async (appeared: boolean) => { setSeedAnswer(appeared); await c.logNight({ seed, seedAppeared: appeared }); };
  // Intensity calibration (research/05): a cue that wakes you is too loud.
  const answer = async (woke: boolean) => {
    await c.logNight({ cueWoke: woke });
    if (!woke) { setAnswered('Good. The volume stays as it is.'); return; }
    const volume = nextCueVolume(p.cue.volume, true);
    await c.store.setProfile({ ...p, cue: { ...p.cue, volume } });
    setAnswered(volume < p.cue.volume
      ? `Cue volume lowered to ${Math.round(volume * 100)}%.`
      : 'The cue is already at its quietest. If it keeps waking you, turn cues off in Settings.');
  };
  return (
    <div class="night">
      <h2>Good morning</h2>
      <p>Before you move: replay your dreams.</p>
      <p class="small muted" style="max-width:420px">{FALSE_AWAKENING_CHECK}</p>
      {seed && (
        <section class="card small" style="max-width:420px">
          {seedAnswer === null ? (
            <>
              <p>Did <b>{seed}</b> show up in a dream you remember?</p>
              <div class="row">
                <button class="btn" onClick={() => answerSeed(true)}>Yes</button>
                <button class="btn" onClick={() => answerSeed(false)}>Not that I remember</button>
              </div>
            </>
          ) : seedAnswer ? <p>Nice. You steered a dream. That is the same skill, one step before lucidity.</p> : <p>That's normal. Seeds take practice, and many dreams are forgotten. Try again.</p>}
        </section>
      )}
      {cued && (
        <section class="card small" style="max-width:420px">
          {answered ?? (
            <>
              <p>Did a sound cue wake you up?</p>
              <div class="row">
                <button class="btn" onClick={() => answer(true)}>Yes</button>
                <button class="btn" onClick={() => answer(false)}>No / not that I noticed</button>
              </div>
              <p class="muted">Heard it inside a dream? Mark that on your dream.</p>
            </>
          )}
        </section>
      )}
      <button class="btn big primary" style="max-width:420px" onClick={() => c.end(true)}>Record now</button>
      <button class="btn ghost" style="margin-top:8px" onClick={async () => {
        // A "no dream" morning still counts towards the habit chain.
        const today = dateKey(new Date());
        if (!captureDays(c.data).has(today)) await c.store.saveMorning({ date: today, noRecall: true, sleepQuality: 0, energy: 0, mood: 0 });
        c.end(false);
      }}>Nothing to record</button>
    </div>
  );
}

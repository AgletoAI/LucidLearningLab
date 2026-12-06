import { Fragment, type ComponentChildren } from 'preact';
import { useEffect, useState } from 'preact/hooks';
import { TopBar } from '../app';
import {
  alarmFromStart, captureDays, daysSinceCapture, isShortOffset, longWakeDeadline, captureRate, chainLength, dreamsInWeek, isGentleTrack, isPaused, lucidInWindow, milestones,
  backupDue, chooseTechnique, napOffered, nextLesson, planNight, quietStretch, realityChecksAllowed, recallDipped, recallStuck, reviewDue, RULES, safetyCheckDue, type NightPlan,
} from '../engine/protocol';
import { LESSONS } from '../content/lessons';
import { addDays, clockOf, dateKey, nightTimeToDate, parseKey, tonightKey } from '../engine/time';
import { useStore, type Store } from '../store';
import type { Data, DateKey, Morning, Phase } from '../types';
import { Card, HoldButton, ProgressBar, Rating, Segmented } from '../ui/kit';
import { alarmHealth, healthy, type AlarmHealth } from '../platform/reliability';
import { AlarmHealthChecks } from './Settings';
import { exportAll, hasAudio } from '../db';
import { saveBackupFile } from '../platform/backup';

export const PHASE_LABEL: Record<Phase, string> = {
  foundation: 'Phase 1 · Dream recall',
  induction: 'Phase 2 · Wake-up technique',
  optimise: 'Phase 3 · Personal tuning',
};

export function Today() {
  const [data, store] = useStore();
  const p = data.profile!;
  const now = new Date();
  const today = dateKey(now);
  const days = captureDays(data);
  const capturedToday = days.has(today);
  // Before the usual wake time "tonight" is the night in progress, unless this
  // morning is already captured (the user is up), then it's the coming night.
  const inProgress = tonightKey(now, p.waketime);
  const tonight = inProgress === today && capturedToday ? addDays(today, 1) : inProgress;
  const plan = planNight(data, tonight);
  const morning = data.mornings.find((m) => m.date === today);
  const lastNight = data.nights.find((n) => n.date === today);
  const isMorning = now.getHours() < 15;
  const ms = milestones(data);
  const next = ms.find((m) => !m.done);
  const dreamsWeek = dreamsInWeek(data.dreams, today);
  const away = daysSinceCapture(data, today);
  const [health, setHealth] = useState<AlarmHealth | null>(null);
  useEffect(() => {
    const check = () => { void alarmHealth().then(setHealth); };
    check();
    const onVis = () => { if (document.visibilityState === 'visible') check(); };
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);

  // Gentle extras, most useful first. Only the first two are shown; the rest wait behind one line.
  const suggestions: [string, ComponentChildren][] = [];
  if (recallDipped(data, today)) suggestions.push(['dip', (
    <Card tone="highlight" title="Recall has dipped: back to basics">
      <p class="small">Fewer than {RULES.recallTargetPerWeek} dreams a week for two weeks. That happens, and recall comes back with the basics. Lucid dreams you don't remember don't count, so this matters most.</p>
      <ul class="small">
        <li>On waking, <b>don't move</b>. Eyes closed, replay the dream before anything else.</li>
        <li>Record something every morning, even a feeling or a fragment.</li>
        <li>At bedtime, mean it: "I will remember my dreams."</li>
      </ul>
      <div class="row">
        <a class="btn" href="#/learn/recall">Recall lesson</a>
        <button class="btn ghost" onClick={() => store.setState({ recallDipSnoozedUntil: addDays(today, 14) })}>Got it</button>
      </div>
    </Card>
  )]);
  if (backupDue(data, today)) suggestions.push(['backup', (
    <Card title="Back up your dream journal">
      <p class="small">Your {data.dreams.length} dreams exist only on this phone. {data.state.lastBackup ? `Last backup: ${data.state.lastBackup}.` : 'You have no backup yet.'} Save a copy somewhere safe — it takes a few seconds.</p>
      <div class="row">
        <button class="btn primary" onClick={async () => {
          try {
            // Voice notes are part of the journal: include them whenever there are any.
            await saveBackupFile(`lucid-learning-lab-${today}.json`, JSON.stringify(await exportAll(data, hasAudio(data))));
            await store.setState({ lastBackup: today });
          } catch { /* cancelled: the reminder stays */ }
        }}>Back up now</button>
        <button class="btn ghost" onClick={() => store.setState({ backupSnoozedUntil: addDays(today, 7) })}>Not now</button>
      </div>
    </Card>
  )]);
  if (reviewDue(data, today)) suggestions.push(['review', (
    <Card title="Weekly review (5 min)">
      <p class="small">Tag this week's dreams: who, where, what was odd. Repeats become your dreamsigns, which make your technique and reality checks personal.</p>
      <a class="btn primary" href="#/review">Start review</a>
    </Card>
  )]);
  if (quietStretch(data, today)) suggestions.push(['quiet', <QuietStretch data={data} store={store} today={today} />]);
  if (nextLesson(data.state)) suggestions.push(['lesson', <LessonCard state={data.state} />]);

  return (
    <div>
      <TopBar title="Today" />
      <div class="row"><span class="badge accent">{PHASE_LABEL[data.state.phase]}</span>
        {isGentleTrack(p) && <span class="badge">Gentle track</span>}</div>

      {isPaused(data.state, today) && (
        <Card tone="warn" title="Practice paused">
          <p class="small">{data.state.pauseReason ?? 'Paused.'} {data.state.pausedUntil !== 'indefinite' && `Resumes after ${data.state.pausedUntil}.`}</p>
          <button class="btn" onClick={() => store.setState({ pausedUntil: null, pauseReason: null })}>Resume now</button>
        </Card>
      )}

      {safetyCheckDue(data.state, today) && data.dreams.length > 0 && (
        <Card tone="highlight" title="Monthly check-in (1 minute)">
          <p class="small">Five quick questions to make sure practice is good for you.</p>
          <a class="btn primary" href="#/safety-check">Start check-in</a>
        </Card>
      )}

      {!capturedToday && away !== null && away > RULES.lapseDays && <FreshStart away={away} today={today} wakeUps={data.state.phase !== 'foundation' && !isGentleTrack(p)} />}

      {(isMorning || !capturedToday) && (
        <Card tone={capturedToday ? undefined : 'highlight'} title={capturedToday ? 'Morning ✓' : isMorning ? 'Good morning — capture first' : "You haven't logged today"}>
          {!capturedToday && <p class="small muted">{isMorning ? p.plans.morning : 'Record a dream you remember, or tap "No dream" to keep your chain going.'}</p>}
          <div class="stack">
            <a class="btn big primary" href="#/capture">Record a dream</a>
            {!capturedToday && (
              <NoDreamButton onLog={() => store.saveMorning({ date: today, noRecall: true, sleepQuality: 0, energy: 0, mood: 0 })} />
            )}
          </div>
          {capturedToday && <MorningCheckIn existing={morning} wbtbLastNight={!!lastNight?.wbtbDone} needsSleepOnset={!!lastNight?.wbtbDone && lastNight.fellAsleepMin === null}
            onSave={async (m, onset) => {
              await store.saveMorning(m);
              if (lastNight && onset !== null) await store.saveNight({ ...lastNight, fellAsleepMin: onset });
            }} />}
        </Card>
      )}

      {plan.wbtb && health && !healthy(health) && (
        <Card tone="warn" title="Your phone may block tonight's alarm">
          <AlarmHealthChecks health={health} />
        </Card>
      )}

      {recallStuck(data, today) && (
        <Card tone="highlight" title="Recall still low? Try dream-catching wake-ups">
          <p class="small">Three weeks in, you're logging steadily but remembering fewer than {RULES.recallTargetPerWeek} dreams a week. That's common, and there's another way in.</p>
          <p class="small">When people in sleep labs are woken from REM sleep they recall a dream about 4 times in 5, and REM is richest late in the night — exactly when the wake-up alarm goes. So wake-ups double as dream-catching: you record whatever you were dreaming, then practise the technique.</p>
          <p class="small muted">2–3 nights a week at most, never two in a row. You can skip any night.</p>
          <div class="row">
            <button class="btn primary" onClick={() => store.setState({ phase: 'induction', phaseSince: today })}>Start wake-ups</button>
            <button class="btn ghost" onClick={() => store.setState({ recallOfferSnoozedUntil: addDays(today, 14) })}>Keep building recall</button>
          </div>
        </Card>
      )}

      {napOffered(data, now) && (
        <Card title="Morning nap session">
          <p class="small">It's a sleep-in morning. Stay up for about an hour, then nap with your technique. The app keeps time and wakes you.</p>
          <a class="btn primary" href="#/nap">Start the hour</a>
        </Card>
      )}

      <TonightCard data={data} store={store} plan={plan} tonight={tonight} />

      <Suggestions items={suggestions} />

      <Card title="Your progress">
        <div class="stats">
          <div class="stat"><b>{chainLength(days, today)}</b><span>day chain</span></div>
          <div class="stat"><b>{captureRate(days, today)}/7</b><span>mornings logged</span></div>
          <div class="stat"><b>{lucidInWindow(data.dreams, today, 30)}</b><span>lucid nights (30d)</span></div>
        </div>
        {data.state.phase === 'foundation' && (
          <div style="margin-top:12px">
            <div class="row spread small"><span>Dreams this week</span><span>{dreamsWeek} / {RULES.recallTargetPerWeek}</span></div>
            <ProgressBar value={dreamsWeek} max={RULES.recallTargetPerWeek} />
            <p class="small muted">Wake-up sessions unlock after a week with recall at 3+ dreams a week (two weeks running, or double where you started).</p>
          </div>
        )}
        {next && <p class="small">Next milestone: <b>{next.title}</b></p>}
        <p class="small muted">The chain survives one missed day. Just don't miss two in a row.</p>
      </Card>

      {realityChecksAllowed(data, today) ? (
        <Card title="Through the day">
          <p class="small muted">A few times a day, really ask: am I dreaming?</p>
          <a class="btn block" href="#/check">Do a reality check now</a>
        </Card>
      ) : !isPaused(data.state, today) && (
        <Card title="Through the day">
          <p class="small muted">Reality-check prompts are off, because of your health screen. Asking "am I dreaming?" over and over can feel unsettling when the world already feels unreal at times, and techniques at bedtime are enough. You can change this in Settings → Health screen.</p>
        </Card>
      )}
    </div>
  );
}

function TonightCard({ data, store, plan, tonight }: { data: Data; store: Store; plan: NightPlan; tonight: DateKey }) {
  const p = data.profile!;
  const [confirmSkip, setConfirmSkip] = useState(false);
  const [reason, setReason] = useState('');
  // Same calculation Night mode uses, from the later of now and the usual bedtime.
  const bed = nightTimeToDate(tonight, p.bedtime, 0);
  const at = alarmFromStart(p, new Date(Math.max(Date.now(), bed.getTime())), plan.wakeMinutes);
  const alarm = at ? clockOf(at.getHours() * 60 + at.getMinutes()) : null;
  const startAt = new Date(Math.max(Date.now(), bed.getTime()));
  const deadline = longWakeDeadline(p, tonight, plan.wakeMinutes);
  const shortOnly = plan.wbtb && at && isShortOffset(p, startAt, at) && deadline.getTime() > Date.now();
  const canAdd = !plan.wbtb && data.state.phase !== 'foundation' && !isGentleTrack(p) && !isPaused(data.state, tonight)
    && !data.nights.some((n) => n.date === addDays(tonight, -1) && n.wbtbDone);
  const skip = () => store.setState({ skipNights: [...data.state.skipNights, tonight] });
  return (
    <Card title={plan.wbtb ? alarm ? `Tonight: wake-up at about ${alarm}` : 'Tonight: wake-up session' : 'Tonight'}>
      <p class="small">{plan.reason}</p>
      {shortOnly && (
        <p class="small"><b>Tip:</b> lights out by <b>{clockOf(deadline.getHours() * 60 + deadline.getMinutes())}</b> and the app can use the later (6 h) wake-up. An earlier wake-up did worse in a sleep-lab comparison.</p>
      )}
      {plan.wbtb && (
        <p class="small muted">Technique: <b>{plan.technique.toUpperCase()}</b> · awake for about {plan.wakeMinutes} min{plan.cue ? ' · sound cues on' : ''}</p>
      )}
      {!plan.wbtb && plan.cue && (
        <p class="small muted">Sound cues on: reality-check training at bedtime, then soft cues late in the night.</p>
      )}
      <div class="stack">
        <a class="btn block primary" href="#/night">Evening routine & Night mode</a>
        {plan.wbtb && !confirmSkip && (
          p.commitment === 1
            ? <button class="btn block ghost" onClick={skip}>Skip tonight</button>
            : <button class="btn block ghost" onClick={() => setConfirmSkip(true)}>Skip tonight…</button>
        )}
        {confirmSkip && (
          <div class="stack">
            <input type="text" placeholder="Why skip? (ill, big day, poor sleep…)" value={reason} onInput={(e) => setReason((e.target as HTMLInputElement).value)} />
            <HoldButton seconds={p.commitment === 3 ? 10 : 5} class="block" disabled={reason.trim().length < 3} onDone={() => void skip()}>
              {reason.trim().length >= 3 ? `Hold ${p.commitment === 3 ? 10 : 5}s to skip` : 'Type a reason first'}
            </HoldButton>
          </div>
        )}
        {canAdd && plan.saved && (
          <button class="btn block ghost" onClick={() => store.setState({ extraNights: [...data.state.extraNights, tonight] })}>Add a wake-up tonight anyway</button>
        )}
      </div>
    </Card>
  );
}

/**
 * Cue-based retrieval before logging "nothing" (03-dream-recall, Grade D).
 * One extra tap; often a fragment comes back, and fragments count.
 */
function NoDreamButton(p: { onLog: () => void }) {
  const [probing, setProbing] = useState(false);
  if (!probing) return <button class="btn block" onClick={() => setProbing(true)}>No dream today (still counts)</button>;
  return (
    <div class="card" style="margin:0">
      <p><b>Before you log nothing — stay still for ten seconds.</b></p>
      <ul class="small">
        <li>Was anyone there? A place?</li>
        <li>Any feeling — worried, happy, rushed?</li>
        <li>What was on your mind the moment you woke?</li>
      </ul>
      <p class="small muted">A single image or feeling counts as a dream. Recording fragments trains recall.</p>
      <div class="stack">
        <a class="btn primary block" href="#/capture">Something came back — record it</a>
        <button class="btn block" onClick={p.onLog}>Still nothing — log the morning</button>
      </div>
    </div>
  );
}

/**
 * Welcome back after a lapse: no guilt, a clear way back in (Lally et al. 2010:
 * a missed day barely dents a forming habit; Dai, Milkman & Riis 2014: fresh starts).
 */
function FreshStart(p: { away: number; today: DateKey; wakeUps: boolean }) {
  const d = parseKey(p.today);
  const toMonday = (8 - d.getDay()) % 7 || 7;
  const toFirst = Math.round((new Date(d.getFullYear(), d.getMonth() + 1, 1).getTime() - d.getTime()) / 86_400_000);
  const [name, days] = toFirst < toMonday ? ['the 1st of the month', toFirst] : ['Monday', toMonday];
  const landmark = days === 1 ? `${name}, tomorrow` : `${name}, in ${days} days`;
  return (
    <Card tone="highlight" title="Welcome back">
      <p>It's been {p.away} days. That's completely normal — everyone has gaps, and a few missed days don't undo what you've built.</p>
      <p class="small">The quickest way back is one small step: log this morning, even if it's "nothing".{p.wakeUps && ' Wake-ups resume after that.'}</p>
      <p class="small muted">Prefer a clean slate? Lots of people restart best on a fresh start, like {landmark}. Your progress is still here either way.</p>
    </Card>
  );
}

const ONSET = [
  { value: 3, label: '< 5 min' }, { value: 8, label: '5–10' }, { value: 15, label: '10–20' },
  { value: 30, label: '20–40' }, { value: 50, label: '40+' },
];

function MorningCheckIn(p: {
  existing?: Morning; wbtbLastNight: boolean; needsSleepOnset: boolean;
  onSave: (m: Morning, onset: number | null) => Promise<void>;
}) {
  const today = dateKey(new Date());
  const rated = p.existing && p.existing.energy > 0;
  const [m, setM] = useState<Morning>(p.existing && rated ? p.existing : { date: today, noRecall: p.existing?.noRecall ?? false, sleepQuality: 3, energy: 3, mood: 3 });
  const [onset, setOnset] = useState<number | null>(null);
  const [open, setOpen] = useState(!rated);
  if (!open) return <button class="btn ghost small" onClick={() => setOpen(true)}>Edit morning check-in</button>;
  return (
    <div style="margin-top:12px">
      <h3>Quick check-in</h3>
      <Rating label="Sleep quality" low="poor" high="great" value={m.sleepQuality} onChange={(v) => setM({ ...m, sleepQuality: v })} />
      <Rating label="Energy" low="exhausted" high="fresh" value={m.energy} onChange={(v) => setM({ ...m, energy: v })} />
      <Rating label="Mood" low="low" high="good" value={m.mood} onChange={(v) => setM({ ...m, mood: v })} />
      {p.needsSleepOnset && (
        <div class="field">
          <div class="small muted" style="margin-bottom:6px">After the technique, how long did you take to fall back asleep?</div>
          <Segmented value={onset ?? -1} onChange={setOnset} options={ONSET} />
        </div>
      )}
      <button class="btn primary block" onClick={async () => { await p.onSave(m, onset); setOpen(false); }}>Save check-in</button>
    </div>
  );
}

/**
 * A long run of practice with no lucid moment. Lucid dreamers call it a dry
 * spell and describe it as normal; the options come from what they report
 * works (a rest week, a different technique, carrying on). Research/13, grade D.
 */
function QuietStretch({ data, store, today }: { data: Data; store: Store; today: DateKey }) {
  const snooze = { quietSnoozedUntil: addDays(today, RULES.quietSnoozeDays) };
  const current = chooseTechnique(data, today);
  const other = current === 'mild' ? 'ssild' : 'mild';
  return (
    <Card tone="highlight" title="A quiet stretch is normal">
      <p class="small">You have practised steadily for about {RULES.quietWindowDays / 7} weeks without a lucid moment. Most lucid dreamers describe stretches like this, often right after a good run. Nothing is wrong, and you choose what happens next.</p>
      <div class="stack">
        <button class="btn" onClick={() => store.setState({ ...snooze, pausedUntil: addDays(today, 7), pauseReason: 'Recharge week. Keep jotting down any dream you remember.' })}>
          Take a recharge week
        </button>
        <button class="btn" onClick={async () => {
          if (data.profile) await store.setProfile({ ...data.profile, techniquePref: other });
          store.setState(snooze);
        }}>Switch to {other.toUpperCase()}</button>
        <button class="btn ghost" onClick={() => store.setState(snooze)}>Keep going as I am</button>
      </div>
      <p class="small muted">A rest week keeps your recall habit and often brings dreams back. Trying harder during a quiet stretch tends not to help. No study has tested these choices.</p>
    </Card>
  );
}

/** One short lesson at a time, for the user's phase, until it has been opened (the lessons were otherwise easy to miss). */
function LessonCard({ state }: { state: Data['state'] }) {
  const id = nextLesson(state);
  const lesson = id ? LESSONS.find((l) => l.id === id) : null;
  if (!lesson) return null;
  return (
    <Card title={`A ${lesson.minutes}-minute read`}>
      <p class="small"><b>{lesson.title}</b></p>
      <p class="small muted">Evidence: {lesson.evidence}</p>
      <a class="btn" href={`#/learn/${lesson.id}`}>Read it</a>
    </Card>
  );
}

/** Only the first few gentle extras show; the rest wait behind one line so Today stays short. */
const SHOWN_SUGGESTIONS = 2;
function Suggestions({ items }: { items: [string, ComponentChildren][] }) {
  const rest = items.slice(SHOWN_SUGGESTIONS);
  return (
    <>
      {items.slice(0, SHOWN_SUGGESTIONS).map(([k, node]) => <Fragment key={k}>{node}</Fragment>)}
      {rest.length > 0 && (
        <details class="more">
          <summary class="small summary">{rest.length} more suggestion{rest.length > 1 ? 's' : ''}</summary>
          {rest.map(([k, node]) => <Fragment key={k}>{node}</Fragment>)}
        </details>
      )}
    </>
  );
}

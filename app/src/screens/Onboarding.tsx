import { useContext, useState } from 'preact/hooks';
import { defaultState, initialPhase } from '../engine/protocol';
import { dateKey } from '../engine/time';
import { isNativeApp, requestPermission } from '../platform/notify';
import { StoreContext } from '../store';
import type { CommitmentLevel, PriorLucid, Profile } from '../types';
import { Card, Check, Field, Segmented } from '../ui/kit';

export const SAFETY_FLAGS: { id: string; label: string }[] = [
  { id: 'bipolar', label: 'Bipolar disorder' },
  { id: 'psychosis', label: 'Psychosis or a schizophrenia-spectrum condition' },
  { id: 'dissociation', label: 'A dissociative disorder, or frequent feelings that things are unreal' },
  { id: 'epilepsy', label: 'Epilepsy or seizures' },
  { id: 'sleep-disorder', label: 'Untreated insomnia, sleep apnoea or narcolepsy' },
  { id: 'ptsd', label: 'PTSD or frequent nightmares' },
  { id: 'under-18', label: 'I am under 18' },
];

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function Onboarding() {
  const store = useContext(StoreContext)!;
  const [step, setStep] = useState(0);
  const [p, setP] = useState<Profile>({
    createdAt: new Date().toISOString(),
    bedtime: '23:00',
    waketime: '07:00',
    sleepOnsetMin: 15,
    sleepInDays: [0, 6],
    baselineRecallPerWeek: 1,
    priorLucid: 'never',
    safety: { flags: [], overridden: false },
    plans: {
      morning: 'When I wake up, I will keep still, replay my dream, then record it before I check anything else.',
      evening: 'When I get into bed, I will open the app, set my intention, and put my phone in the same spot.',
      alarm: 'When the wake-up alarm goes, I will sit up, turn on a dim light and open the journal.',
    },
    commitment: 2,
    wbtbPerWeek: 3,
    rc: { start: '09:00', end: '21:00', perDay: 4 },
    techniquePref: 'auto',
    cue: { enabled: false, volume: 0.3 },
    voiceURI: null,
    treat: '',
    buddy: '',
  });
  const set = (patch: Partial<Profile>) => setP({ ...p, ...patch });

  const finish = async () => {
    await requestPermission().catch(() => false);
    const today = dateKey(new Date());
    await store.setState({ ...defaultState(today), phase: initialPhase(p), phaseSince: today });
    await store.setProfile({ ...p, createdAt: new Date().toISOString() });
    location.hash = '#/today';
  };

  const steps = [
    <Card title="Welcome to Lucid Learning Lab">
      <p>This app trains you to have lucid dreams — dreams where you know you're dreaming — using the techniques with the best scientific evidence.</p>
      <p><b>It works if you stick with it.</b> Expect a few weeks of building dream recall, then short early-morning sessions 2–3 nights a week. The app plans everything for you.</p>
      <ul class="small">
        <li>Free and open source.</li>
        <li><b>Everything stays on this device.</b> No accounts, no servers, no trackers.</li>
        <li>Not medical advice. You can pause any time.</li>
      </ul>
    </Card>,

    <Card title="A quick safety check">
      <p class="small muted">Tick anything that applies. Your answers never leave this device. If anything applies, you'll start on a gentle track with no night-time alarms, and we suggest talking to a professional first.</p>
      {SAFETY_FLAGS.map((f) => (
        <Check key={f.id} checked={p.safety.flags.includes(f.id)}
          onChange={(v) => set({ safety: { overridden: false, flags: v ? [...p.safety.flags, f.id] : p.safety.flags.filter((x) => x !== f.id) } })}>
          {f.label}
        </Check>
      ))}
    </Card>,

    <Card title="Your sleep">
      <div class="row">
        <div class="grow"><Field label="Usual bedtime"><input type="time" value={p.bedtime} onInput={(e) => set({ bedtime: (e.target as HTMLInputElement).value })} /></Field></div>
        <div class="grow"><Field label="Usual wake time"><input type="time" value={p.waketime} onInput={(e) => set({ waketime: (e.target as HTMLInputElement).value })} /></Field></div>
      </div>
      <Field label="How long do you usually take to fall asleep?">
        <Segmented value={p.sleepOnsetMin} onChange={(v) => set({ sleepOnsetMin: v })}
          options={[5, 15, 30, 45].map((v) => ({ value: v, label: `${v} min` }))} />
      </Field>
      <Field label="Mornings you can sleep in" hint="Wake-up nights go before these mornings when possible.">
        <div class="chips">
          {DAYS.map((d, i) => (
            <button type="button" class="chip" key={d} aria-pressed={p.sleepInDays.includes(i)}
              onClick={() => set({ sleepInDays: p.sleepInDays.includes(i) ? p.sleepInDays.filter((x) => x !== i) : [...p.sleepInDays, i] })}>
              {d}
            </button>
          ))}
        </div>
      </Field>
    </Card>,

    <Card title="Your dreams so far">
      <Field label="In a typical week, how many dreams do you remember?">
        <Segmented value={p.baselineRecallPerWeek} onChange={(v) => set({ baselineRecallPerWeek: v })}
          options={[0, 1, 2, 3, 5, 7].map((v) => ({ value: v, label: v === 7 ? '7+' : String(v) }))} />
      </Field>
      <Field label="Have you had a lucid dream before?">
        <Segmented<PriorLucid> value={p.priorLucid} onChange={(v) => set({ priorLucid: v })}
          options={[
            { value: 'never', label: 'Never' }, { value: 'once', label: 'Once' }, { value: 'few', label: 'A few times' },
            { value: 'monthly', label: 'Monthly' }, { value: 'weekly', label: 'Weekly' },
          ]} />
      </Field>
      <p class="small muted">Already remember 3+ dreams a week and had lucid dreams before? You'll skip straight to the wake-up technique.</p>
    </Card>,

    <Card title="Your if-then plans">
      <p class="small muted">Specific "when X, I will Y" plans make people much more likely to follow through. Edit them to fit your life.</p>
      <Field label="Morning"><textarea rows={3} value={p.plans.morning} onInput={(e) => set({ plans: { ...p.plans, morning: (e.target as HTMLTextAreaElement).value } })} /></Field>
      <Field label="Evening"><textarea rows={3} value={p.plans.evening} onInput={(e) => set({ plans: { ...p.plans, evening: (e.target as HTMLTextAreaElement).value } })} /></Field>
      <Field label="Wake-up alarm"><textarea rows={3} value={p.plans.alarm} onInput={(e) => set({ plans: { ...p.plans, alarm: (e.target as HTMLTextAreaElement).value } })} /></Field>
      <Field label="Something you'll enjoy only during wake-up sessions (optional)" hint="A podcast, a book, a playlist. Pairing a chore with a treat makes it easier.">
        <input type="text" value={p.treat} placeholder="e.g. my favourite sci-fi audiobook" onInput={(e) => set({ treat: (e.target as HTMLInputElement).value })} />
      </Field>
    </Card>,

    <Card title="How firm should the app be?">
      <p class="small muted">You choose how hard the app pushes you. You can change this any time.</p>
      <Segmented<CommitmentLevel> value={p.commitment} onChange={(v) => set({ commitment: v })}
        options={[{ value: 1, label: 'Gentle' }, { value: 2, label: 'Committed' }, { value: 3, label: 'Ulysses' }]} />
      <ul class="small" style="margin-top:12px">
        {p.commitment === 1 && <><li>Reminders only.</li><li>Alarms stop with one tap.</li></>}
        {p.commitment === 2 && <><li>To stop the wake-up alarm you type a short phrase — enough to really wake you.</li><li>Skipping a session takes a 5-second hold and a reason.</li></>}
        {p.commitment === 3 && <><li>To stop the alarm: type a phrase and solve a sum.</li><li>You must log your dream (or "no dream") before going on.</li><li>Skipping takes a 10-second hold and a reason.</li></>}
      </ul>
      <Field label="Wake-up nights per week">
        <Segmented value={p.wbtbPerWeek} onChange={(v) => set({ wbtbPerWeek: v })} options={[{ value: 2, label: '2' }, { value: 3, label: '3' }]} />
      </Field>
    </Card>,

    <Card title="Ready">
      <p>Here's how it works:</p>
      <ol>
        <li><b>Every morning:</b> record your dreams (or tap "No dream").</li>
        <li><b>Every evening:</b> open Night mode for a 2-minute routine.</li>
        <li><b>Some nights:</b> the app wakes you early for a short guided technique.</li>
        <li><b>During the day:</b> a few quick "Am I dreaming?" checks.</li>
      </ol>
      {isNativeApp()
        ? <p class="small muted">Next, allow notifications so alarms and reminders work even when the app is closed.</p>
        : <p class="small muted">Tip: add this app to your home screen. Reminders work while it's open; at night, Night mode keeps it open and wakes you. On iPhone, also set a backup phone alarm.</p>}
    </Card>,
  ];

  return (
    <div>
      <div class="row spread" style="padding-top:12px"><b>Lucid Learning Lab</b><span class="small muted">{step + 1} / {steps.length}</span></div>
      {steps[step]}
      <div class="row">
        {step > 0 && <button class="btn" onClick={() => setStep(step - 1)}>Back</button>}
        <div class="grow" />
        {step < steps.length - 1
          ? <button class="btn primary" onClick={() => setStep(step + 1)}>Continue</button>
          : <button class="btn primary" onClick={finish}>Start</button>}
      </div>
    </div>
  );
}

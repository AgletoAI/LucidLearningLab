import { useEffect, useRef, useState } from 'preact/hooks';
import { TopBar } from '../app';
import { lucidityCue, unlockAudio } from '../audio/tones';
import { localVoices, runGuide, voicesReady } from '../audio/speech';
import { exportAll, hasAudio, importAll, wipeEverything } from '../db';
import { requestPersistence, saveBackupFile, shareText } from '../platform/backup';
import { deleteAudio } from '../db';
import { Recorder } from '../ui/Recorder';
import { alarmHealth, fixBattery, fixExactAlarms, fixNotifications, type AlarmHealth } from '../platform/reliability';
import { isGentleTrack, RC_HOLD_FLAGS, realityChecksAllowed, RULES, weekSummary } from '../engine/protocol';
import { CUE_TRAINING_ROUNDS } from '../content/scripts';
import { addDays, dateKey } from '../engine/time';
import { isNativeApp, requestPermission } from '../platform/notify';
import { useStore } from '../store';
import type { CommitmentLevel, Profile } from '../types';
import { Card, Check, Field, HoldButton, Segmented } from '../ui/kit';
import { Icon } from '../ui/icons';
import { SAFETY_FLAGS } from './Onboarding';

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

/** First moves for the lucid plan, drawn from what lucid dreamers report (research/13, grade D). */
const LUCID_FIRST_MOVES = [
  'Look at my hands and steady myself',
  'Ask a dream figure: Who are you?',
  'Walk through a door and see where it leads',
  'Fly up and look around',
  'Greet any scary figure calmly',
];

export function Settings() {
  const [data, store] = useStore();
  const p = data.profile!;
  const today = dateKey(new Date());
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>(localVoices());
  const [msg, setMsg] = useState<string | null>(null);
  const [confirmOverride, setConfirmOverride] = useState(false);
  const [notif, setNotif] = useState(typeof Notification === 'undefined' ? 'unsupported' : Notification.permission);
  const fileRef = useRef<HTMLInputElement>(null);

  const [persisted, setPersisted] = useState<boolean | null>(null);
  const [health, setHealth] = useState<AlarmHealth | null>(null);
  const refreshHealth = () => { void alarmHealth().then(setHealth); };
  useEffect(() => {
    voicesReady().then(setVoices).catch(() => undefined);
    void requestPersistence().then(setPersisted);
    refreshHealth();
    // Re-check after the user comes back from a system settings screen.
    const onVis = () => { if (document.visibilityState === 'visible') refreshHealth(); };
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);

  const set = (patch: Partial<Profile>) => store.setProfile({ ...p, ...patch });
  const flash = (m: string) => { setMsg(m); setTimeout(() => setMsg(null), 3000); };

  const share = async () => {
    if (await shareText(weekSummary(data, today)) === 'copied') flash('Copied — paste it to your buddy.');
  };

  const doExport = async (audio: boolean) => {
    try {
      const file = await exportAll(data, audio);
      await saveBackupFile(`lucid-learning-lab-${today}.json`, JSON.stringify(file));
      await store.setState({ lastBackup: today });
      flash('Backup saved.');
    } catch (e) {
      const err = e as Error;
      if (err.name !== 'AbortError' && !/cancel/i.test(err.message)) flash(`Backup failed: ${err.message}`);
    }
  };
  const doImport = async (f: File) => {
    try {
      let parsed: unknown;
      try { parsed = JSON.parse(await f.text()); } catch { throw new Error('That file is not a readable backup.'); }
      if (!confirm('Replace everything in the app with this backup? What is on this phone now will be replaced. If the file cannot be used, nothing changes.')) return;
      const { skipped } = await importAll(parsed);
      if (skipped) alert(`Restored. ${skipped} damaged ${skipped === 1 ? 'entry was' : 'entries were'} left out.`);
      location.reload();
    } catch (e) {
      flash(`Import failed: ${(e as Error).message}`);
    }
  };

  const paused = data.state.pausedUntil;
  const gentle = isGentleTrack(p);

  return (
    <div>
      <TopBar title="Settings" back="today" />
      {msg && <div class="toast">{msg}</div>}

      <Card title="Pause">
        {paused ? (
          <>
            <p>Paused {paused === 'indefinite' ? 'until you resume' : `until ${paused}`}. {data.state.pauseReason}</p>
            <button class="btn primary block" onClick={() => store.setState({ pausedUntil: null, pauseReason: null })}>Resume</button>
          </>
        ) : (
          <>
            <p class="small muted">Ill, travelling, stressed, or just need a break? Pausing stops wake-ups and every reminder, including the "Am I dreaming?" prompts. Morning journaling stays available. Nothing is lost.</p>
            <div class="row">
              <button class="btn" onClick={() => store.setState({ pausedUntil: addDays(today, 7), pauseReason: 'Taking a week off.' })}>1 week</button>
              <button class="btn" onClick={() => store.setState({ pausedUntil: addDays(today, 14), pauseReason: 'Taking two weeks off.' })}>2 weeks</button>
              <button class="btn" onClick={() => store.setState({ pausedUntil: 'indefinite', pauseReason: 'Paused.' })}>Until I resume</button>
            </div>
          </>
        )}
      </Card>

      <Card title="Sleep schedule">
        <div class="row">
          <Field label="Usual bedtime"><input type="time" value={p.bedtime} onChange={(e) => { const v = (e.target as HTMLInputElement).value; if (v) set({ bedtime: v }); }} /></Field>
          <Field label="Usual wake time"><input type="time" value={p.waketime} onChange={(e) => { const v = (e.target as HTMLInputElement).value; if (v) set({ waketime: v }); }} /></Field>
        </div>
        <Field group label="Mornings you can sleep in" hint="Wake-up nights are placed before these first.">
          <div class="chips">
            {DAYS.map((d, i) => (
              <button type="button" key={d} class="chip" aria-pressed={p.sleepInDays.includes(i)}
                onClick={() => set({ sleepInDays: p.sleepInDays.includes(i) ? p.sleepInDays.filter((x) => x !== i) : [...p.sleepInDays, i] })}>{d}</button>
            ))}
          </div>
        </Field>
      </Card>

      <Card title="Commitment">
        <Segmented<CommitmentLevel> value={p.commitment} onChange={(commitment) => set({ commitment })}
          options={[{ value: 1, label: 'Gentle' }, { value: 2, label: 'Committed' }, { value: 3, label: 'Ulysses' }]} />
        <p class="small muted">
          {p.commitment === 1 && 'Plain reminders. Skipping is one tap.'}
          {p.commitment === 2 && 'Skipping needs a short hold and a reason. The alarm asks you to type a phrase.'}
          {p.commitment === 3 && 'Your past self binds your future self: longer holds, and the alarm needs a phrase and a sum. Safety skips are always available.'}
        </p>
        <Field group label="Wake-up nights per week (at most)">
          <Segmented<2 | 3> value={p.wbtbPerWeek} onChange={(wbtbPerWeek) => set({ wbtbPerWeek })}
            options={[{ value: 2, label: '2' }, { value: 3, label: '3' }]} />
        </Field>
        <p class="small muted">Never two nights in a row — interrupted sleep on consecutive nights lowers mood (Finan et al. 2015).</p>
      </Card>

      <Card title="Your plans">
        <Field label="Morning (if–then)"><textarea rows={2} value={p.plans.morning} onChange={(e) => set({ plans: { ...p.plans, morning: (e.target as HTMLTextAreaElement).value } })} /></Field>
        <Field label="Evening (if–then)"><textarea rows={2} value={p.plans.evening} onChange={(e) => set({ plans: { ...p.plans, evening: (e.target as HTMLTextAreaElement).value } })} /></Field>
        <Field label="Alarm (if–then)"><textarea rows={2} value={p.plans.alarm} onChange={(e) => set({ plans: { ...p.plans, alarm: (e.target as HTMLTextAreaElement).value } })} /></Field>
        <Field label="Wake-period treat" hint="Something small you only get during the wake-up — a favourite tea, a chapter of a book."><input value={p.treat} onInput={(e) => set({ treat: (e.target as HTMLInputElement).value })} /></Field>
      </Card>

      <Card title="Reality checks">
        {!realityChecksAllowed({ profile: p, state: data.state }, today) && !paused && (
          <p class="small">Prompts are off, because of your health screen ({p.safety.flags.filter((f) => RC_HOLD_FLAGS.includes(f)).join(', ')}). Repeatedly asking "am I dreaming?" can feel unsettling when the world already feels unreal at times. They come back if you choose the full protocol below.</p>
        )}
        <div class="row">
          <Field label="From"><input type="time" value={p.rc.start} onChange={(e) => { const v = (e.target as HTMLInputElement).value; if (v) set({ rc: { ...p.rc, start: v } }); }} /></Field>
          <Field label="Until"><input type="time" value={p.rc.end} onChange={(e) => { const v = (e.target as HTMLInputElement).value; if (v) set({ rc: { ...p.rc, end: v } }); }} /></Field>
        </div>
        <Field group label="Prompts per day" hint="A few mindful checks beat many rote ones. 0 turns them off.">
          <Segmented value={p.rc.perDay} onChange={(perDay) => set({ rc: { ...p.rc, perDay } })}
            options={[0, 2, 4, 6].map((v) => ({ value: v, label: String(v) }))} />
        </Field>
      </Card>

      <Card title="Technique">
        <Segmented value={p.techniquePref} onChange={(techniquePref) => set({ techniquePref })}
          options={[{ value: 'auto', label: 'Let the app test' }, { value: 'ssild', label: 'SSILD' }, { value: 'mild', label: 'MILD' }]} />
        <p class="small muted">"Let the app test" alternates SSILD and MILD, then settles on whichever works better for you.</p>
        <Check checked={!!p.noImagery} onChange={(noImagery) => set({ noImagery })}>
          I don't see pictures in my mind
        </Check>
        <p class="small muted">MILD and the dream seed then use words and feelings instead of pictures. SSILD never needs pictures. People who cannot picture things report less vivid dreams on average, and no study has tested MILD for them, so see which technique works for you.</p>
      </Card>

      <Card title="Morning naps (optional)">
        <Check checked={!!p.morningNaps} onChange={(morningNaps) => set({ morningNaps })}>
          Offer a morning nap session on sleep-in days
        </Check>
        <p class="small muted">Stay up about an hour after waking, then nap with the technique; the alarm goes after {RULES.napMaxMinutes} minutes. Morning naps worked in sleep-lab studies; at home the evidence is weaker. An option if night-time wake-ups don't suit you. {isGentleTrack(p) ? 'Not offered on the gentle track.' : ''}</p>
      </Card>

      <Card title="Sound cue (experimental)">
        <Check checked={p.cue.enabled} onChange={(enabled) => set({ cue: { ...p.cue, enabled } })}>
          Reality-check training with a sound cue at bedtime, then soft cues while you sleep
        </Check>
        <p class="small muted">Targeted lucidity reactivation. At bedtime you do {CUE_TRAINING_ROUNDS} quick reality checks (pinch your nose, "how did I get here?"), each started by the cue. The same cue then plays softly: after your wake-up on wake-up nights, otherwise twice in each of the two late-night stretches when dreaming sleep is most likely. Leave Night mode open on a charger.</p>
        <p class="small muted">Evidence is mixed: it helped in a home phone-app study (Konkoly 2024) but added nothing on top of SSILD in a lab study, where cues disturbed sleep in about a quarter of cued periods. Without a sleep tracker the app estimates when you dream, so some cues will miss. Each morning it asks if a cue woke you and turns the volume down if so.</p>
        <Field label={`Volume: ${Math.round(p.cue.volume * 100)}%`}>
          <input type="range" min="0.05" max="1" step="0.05" value={p.cue.volume}
            onChange={(e) => set({ cue: { ...p.cue, volume: Number((e.target as HTMLInputElement).value) } })} />
        </Field>
        <button class="btn" onClick={() => { unlockAudio(); lucidityCue(p.cue.volume); }}>Play cue</button>
      </Card>

      <Card title="Dream seed and your own voice">
        <p class="small muted">On a wake-up night you can pick a dream seed (a theme to expect). While you fall back asleep, a few soft prompts remind you of it. In lab and remote studies, prompts like this at sleep onset steered dream content, and your own voice may work best (Haar Horowitz 2026; Bellaiche 2024). Nothing is uploaded: the recording stays on this phone.</p>
        <Check checked={p.seedPrompts !== false} onChange={(seedPrompts) => set({ seedPrompts })}>
          Play soft prompts at sleep onset after a wake-up
        </Check>
        <Field group label="Your own-voice prompt (optional)" hint='Say, in your own voice: "Remember to think of ..., and next time I am dreaming I will remember I am dreaming." It plays instead of the on-device voice, so re-record it when your theme changes. Leave empty to have tonight&apos;s seed read for you.'>
          <Recorder audioId={p.ownVoiceId ?? null} onChange={(id) => {
            if (p.ownVoiceId) void deleteAudio(p.ownVoiceId);
            set({ ownVoiceId: id });
          }} />
        </Field>
        <Field label="When I realise I'm dreaming, I will first…" hint="Pre-deciding your first move (a plan, not a technique) is one of the best-tested ways to follow through. Start with the eye signal, then this.">
          <input value={p.lucidGoal ?? ''} maxLength={80} placeholder="e.g. fly up and look around" onInput={(e) => set({ lucidGoal: (e.target as HTMLInputElement).value })} />
        </Field>
        <div class="chips" aria-label="First move ideas">
          {LUCID_FIRST_MOVES.map((m) => <button type="button" class="chip" key={m} aria-pressed={p.lucidGoal === m} onClick={() => set({ lucidGoal: m })}>{m}</button>)}
        </div>
        <p class="small muted">Ideas, not a promise: lucid dreamers report that these work, but none has been tested. Gentle ones first. Staying calm matters more than the move.</p>
      </Card>

      <Card title="Voice guide">
        {voices.length === 0 ? (
          <p class="small muted">No on-device voice found. Guides will use chimes and on-screen text instead. (Only on-device voices are used, so nothing is sent online.)</p>
        ) : (
          <>
            <Field label="Voice">
              <select value={p.voiceURI ?? ''} onChange={(e) => set({ voiceURI: (e.target as HTMLSelectElement).value || null })}>
                <option value="">Automatic</option>
                {voices.map((v) => <option key={v.voiceURI} value={v.voiceURI}>{v.name} ({v.lang})</option>)}
              </select>
            </Field>
            <button class="btn" onClick={() => runGuide([{ say: 'This is how your guide will sound at night.' }], { voiceURI: p.voiceURI, volume: 0.8 })}>Test voice</button>
          </>
        )}
      </Card>

      <Card title="Accountability buddy (optional)">
        <Field label="Buddy's name" hint="Someone you send a weekly summary to. The app never contacts anyone — you share it yourself.">
          <input value={p.buddy} onInput={(e) => set({ buddy: (e.target as HTMLInputElement).value })} />
        </Field>
        <button class="btn" onClick={share}>Share this week's summary</button>
      </Card>

      <Card title="Notifications">
        {isNativeApp() ? (
          health && <AlarmHealthChecks health={health} />
        ) : (
          <p class="small muted">
            Status: <b>{notif}</b>. In a browser, reminders only fire reliably while the app is open. For the night alarm, keep the
            Night screen open; on iPhone also set a backup alarm in the Clock app.
          </p>
        )}
        <button class="btn" onClick={async () => { await requestPermission(); setNotif(typeof Notification === 'undefined' ? 'unsupported' : Notification.permission); }}>Allow notifications</button>
      </Card>

      <Card title="Health screen">
        {SAFETY_FLAGS.map((f) => (
          <Check key={f.id} checked={p.safety.flags.includes(f.id)}
            onChange={(on) => set({ safety: { ...p.safety, flags: on ? [...p.safety.flags, f.id] : p.safety.flags.filter((x) => x !== f.id) } })}>
            {f.label}
          </Check>
        ))}
        {p.safety.flags.length > 0 && (
          <div>
            <p class="small">
              {gentle
                ? 'You are on the gentle track: journaling, reality checks and techniques at bedtime only — no night-time wake-ups.'
                : 'You chose the full protocol despite the items above.'}
            </p>
            {p.safety.overridden ? (
              <button class="btn" onClick={() => set({ safety: { ...p.safety, overridden: false } })}>Return to the gentle track</button>
            ) : confirmOverride ? (
              <Card tone="warn">
                <p class="small">Only do this if a doctor who knows your history agrees. Sleep disruption can worsen these conditions.</p>
                <HoldButton seconds={5} onDone={() => { set({ safety: { ...p.safety, overridden: true } }); setConfirmOverride(false); }}>Hold: my doctor agrees</HoldButton>
              </Card>
            ) : (
              <button class="btn ghost small" onClick={() => setConfirmOverride(true)}>Use the full protocol anyway…</button>
            )}
          </div>
        )}
        <a class="btn block" href="#/safety-check">Take the monthly check-in now</a>
      </Card>

      <Card title="Your data">
        <p class="small muted">Everything lives on this device only. No accounts, no servers, no analytics. Back up regularly — if you clear your browser data or uninstall the app, it's gone.</p>
        <p class="small">Last backup: <b>{data.state.lastBackup ?? 'never'}</b>{persisted !== null && <> · Storage protected from automatic clean-up: <b>{persisted ? 'yes' : 'no'}</b>{!persisted && ' (add the app to your Home Screen to improve this)'}</>}</p>
        <div class="row">
          <button class="btn primary" onClick={() => doExport(hasAudio(data))}>Back up{hasAudio(data) ? ' (with voice notes)' : ''}</button>
          {hasAudio(data) && <button class="btn" onClick={() => doExport(false)}>Back up without voice notes (smaller)</button>}
          <button class="btn" onClick={() => fileRef.current?.click()}>Restore from a backup</button>
          <input ref={fileRef} type="file" accept="application/json,.json" hidden
            onChange={(e) => { const f = (e.target as HTMLInputElement).files?.[0]; if (f) doImport(f); }} />
        </div>
        <details>
          <summary class="small summary">Delete everything</summary>
          <p class="small">This permanently erases all dreams, voice notes and settings on this device.</p>
          <HoldButton seconds={3} class="danger" onDone={async () => { await wipeEverything(); location.hash = ''; location.reload(); }}>Hold to delete everything</HoldButton>
        </details>
      </Card>

      <Card title="About">
        <p class="small">Lucid Learning Lab is free, open-source software (MIT licence). It contains no trackers, ads or analytics and makes no network requests with your data. Techniques and evidence grades come from the project's research notes.</p>
        <p class="small muted">Not medical advice. If sleep or mood suffers, stop and talk to a professional.</p>
        <p class="small muted">Version {__APP_VERSION__}</p>
      </Card>
    </div>
  );
}

/** Android: the three settings that decide whether the wake-up alarm really fires. */
export function AlarmHealthChecks({ health }: { health: AlarmHealth }) {
  const row = (ok: boolean, label: string, fix: () => unknown, fixLabel: string) => (
    <div class="row spread" style="margin:6px 0">
      <span class="small"><Icon name={ok ? 'check' : 'warn'} size={18} class={`inline ${ok ? 'ok' : 'attn'}`} />{ok ? 'OK: ' : 'Needs attention: '}{label}</span>
      {!ok && <button class="btn" onClick={() => void fix()}>{fixLabel}</button>}
    </div>
  );
  return (
    <div>
      <p class="small muted">For the wake-up alarm to fire on time with the app closed:</p>
      {row(health.notifications, 'Notifications allowed', fixNotifications, 'Allow')}
      {row(health.exact, 'Exact alarms allowed', fixExactAlarms, 'Open settings')}
      {row(health.battery, 'Battery optimisation off for this app', fixBattery, 'Open settings')}
      {!health.battery && <p class="small muted">In the list, find Lucid Learning Lab and choose "Don't optimise" or "Unrestricted".</p>}
    </div>
  );
}

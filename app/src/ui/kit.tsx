import type { ComponentChildren } from 'preact';
import { useEffect, useRef, useState } from 'preact/hooks';
import { Icon } from './icons';

export function Card(p: { title?: string; children: ComponentChildren; tone?: 'highlight' | 'warn' | 'bad'; id?: string }) {
  return (
    <section class={`card ${p.tone ?? ''}`} id={p.id}>
      {p.title && <h2>{p.title}</h2>}
      {p.children}
    </section>
  );
}

export function Segmented<T extends string | number>(p: {
  value: T; options: { value: T; label: string }[]; onChange: (v: T) => void; label?: string;
}) {
  return (
    <div class="seg" role="group" aria-label={p.label}>
      {p.options.map((o) => (
        <button type="button" key={String(o.value)} aria-pressed={o.value === p.value} onClick={() => p.onChange(o.value)}>
          {o.label}
        </button>
      ))}
    </div>
  );
}

/** 1–5 rating with words at the ends. */
export function Rating(p: { value: number; onChange: (v: number) => void; low: string; high: string; label: string }) {
  return (
    <div class="field">
      <div class="small muted" style="margin-bottom:6px">{p.label}</div>
      <Segmented label={p.label} value={p.value} onChange={p.onChange}
        options={[1, 2, 3, 4, 5].map((v) => ({ value: v, label: String(v) }))} />
      <div class="row spread small muted"><span>{p.low}</span><span>{p.high}</span></div>
    </div>
  );
}

let fieldIds = 0;

/**
 * A labelled form field. A <label> hands a tap on its text to the first control
 * inside it, which is right for one input but wrong for a group of buttons
 * (tapping the question would flip the first option), so a `group` field is a
 * plain labelled group instead.
 */
export function Field(p: { label: string; children: ComponentChildren; hint?: string; group?: boolean }) {
  const [id] = useState(() => `field-${++fieldIds}`);
  if (p.group) {
    return (
      <div class="field" role="group" aria-labelledby={id}>
        <span class="field-label" id={id}>{p.label}</span>
        {p.children}
        {p.hint && <div class="small muted" style="margin-top:4px">{p.hint}</div>}
      </div>
    );
  }
  return (
    <label class="field">
      <span>{p.label}</span>
      {p.children}
      {p.hint && <div class="small muted" style="margin-top:4px">{p.hint}</div>}
    </label>
  );
}

export function Check(p: { checked: boolean; onChange: (v: boolean) => void; children: ComponentChildren }) {
  return (
    <label class="check">
      <input type="checkbox" checked={p.checked} onChange={(e) => p.onChange((e.target as HTMLInputElement).checked)} />
      <span>{p.children}</span>
    </label>
  );
}

/** Free-text tags with suggestions from tags used before. */
export function TagInput(p: { value: string[]; suggestions: string[]; onChange: (v: string[]) => void }) {
  const [draft, setDraft] = useState('');
  const add = (t: string) => {
    const tag = t.trim().toLowerCase();
    if (tag && !p.value.includes(tag)) p.onChange([...p.value, tag]);
    setDraft('');
  };
  const sugg = p.suggestions.filter((s) => !p.value.includes(s)).slice(0, 12);
  return (
    <div class="stack">
      <div class="chips">
        {p.value.map((t) => (
          <button type="button" class="chip" aria-pressed key={t} onClick={() => p.onChange(p.value.filter((x) => x !== t))}>
            {t} <Icon name="close" size={14} />
          </button>
        ))}
      </div>
      <input type="text" placeholder="Add a tag: person, place, feeling, oddity… then Enter" value={draft}
        onInput={(e) => setDraft((e.target as HTMLInputElement).value)}
        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); add(draft); } }}
        onBlur={() => draft && add(draft)} />
      {sugg.length > 0 && (
        <div class="chips">
          {sugg.map((s) => <button type="button" class="chip" key={s} onClick={() => add(s)}>+ {s}</button>)}
        </div>
      )}
    </div>
  );
}

export function ProgressBar(p: { value: number; max: number }) {
  const pct = Math.max(0, Math.min(100, (p.value / Math.max(1, p.max)) * 100));
  return <div class="progress" role="progressbar" aria-valuenow={p.value} aria-valuemax={p.max}><div style={`width:${pct}%`} /></div>;
}

/**
 * A button that has to be held down, so a stray tap can't trigger it. The same
 * effort is available without holding: "Can't hold?" starts a visible countdown
 * that can be cancelled, for switch, screen-reader and one-handed use.
 */
export function HoldButton(p: { seconds: number; onDone: () => void; children: ComponentChildren; class?: string; disabled?: boolean }) {
  const [progress, setProgress] = useState(0);
  const [timer, setTimer] = useState<number | null>(null);
  const [short, setShort] = useState(false);
  const [left, setLeft] = useState<number | null>(null);
  const live = useRef<number | null>(null);
  const wait = useRef<number | null>(null);
  const hint = useRef<number | null>(null);
  const heldSince = useRef(0);
  const holdBtn = useRef<HTMLButtonElement>(null);
  const cancelBtn = useRef<HTMLButtonElement>(null);
  const waitSeconds = Math.max(p.seconds, 5); // a bit longer than the hold: nothing here can be undone by accident
  // Leaving the screen mid-hold or mid-countdown must not leave a timer running.
  useEffect(() => () => {
    for (const t of [live.current, wait.current, hint.current]) if (t) window.clearInterval(t);
  }, []);
  const start = () => {
    if (live.current || wait.current || p.disabled) return; // already holding (a second finger or key repeat)
    const t0 = Date.now();
    heldSince.current = t0;
    const id = window.setInterval(() => {
      const v = (Date.now() - t0) / (p.seconds * 1000);
      setProgress(v);
      if (v >= 1) { window.clearInterval(id); live.current = null; setTimer(null); setProgress(0); p.onDone(); }
    }, 50);
    live.current = id;
    setTimer(id);
  };
  const cancel = () => {
    if (!live.current) return;
    window.clearInterval(live.current);
    live.current = null; setTimer(null);
    // A tap that ended early gets a hint instead of silence.
    if (Date.now() - heldSince.current < p.seconds * 1000) {
      setShort(true);
      if (hint.current) window.clearTimeout(hint.current);
      hint.current = window.setTimeout(() => setShort(false), 2500);
    }
    setProgress(0);
  };
  const startWait = () => {
    if (wait.current) return;
    let n = waitSeconds;
    setLeft(n);
    wait.current = window.setInterval(() => {
      n -= 1;
      if (n > 0) { setLeft(n); return; }
      window.clearInterval(wait.current!); wait.current = null; setLeft(null); p.onDone();
    }, 1000);
  };
  const stopWait = () => {
    if (wait.current) window.clearInterval(wait.current);
    wait.current = null; setLeft(null);
    window.setTimeout(() => holdBtn.current?.focus(), 0); // keep keyboard and screen-reader focus on this control
  };
  // The link that was just used disappears; move focus to the thing that can stop the countdown.
  useEffect(() => { if (left === waitSeconds) cancelBtn.current?.focus(); }, [left]);
  return (
    <div class={`hold ${p.class?.includes('block') ? 'wide' : ''}`}>
      <button type="button" ref={holdBtn} class={`btn ${p.class ?? ''}`} disabled={p.disabled || left !== null}
        onPointerDown={start} onPointerUp={cancel} onPointerLeave={cancel} onPointerCancel={cancel}
        onKeyDown={(e) => { if ((e.key === 'Enter' || e.key === ' ') && !e.repeat && !timer) { e.preventDefault(); start(); } }}
        onKeyUp={(e) => { if (e.key === 'Enter' || e.key === ' ') cancel(); }}
        onContextMenu={(e) => e.preventDefault()}
        style={progress ? `background: linear-gradient(90deg, rgba(76,194,176,.45) ${progress * 100}%, transparent 0)` : ''}>
        {p.children}
      </button>
      {short && left === null && <div class="small muted" role="status">Keep holding until the bar fills.</div>}
      {!p.disabled && left === null && (
        <button type="button" class="linkish" onClick={startWait}>Can't hold? Tap here and wait {waitSeconds} seconds instead</button>
      )}
      {left !== null && (
        <div class="row spread" style="width:100%">
          <span class="small" aria-hidden="true">Going ahead in {left}…</span>
          <span class="sr-only" role="status">Going ahead in {waitSeconds} seconds. Choose Cancel to stop.</span>
          <button type="button" ref={cancelBtn} class="linkish" onClick={stopWait}>Cancel</button>
        </div>
      )}
    </div>
  );
}

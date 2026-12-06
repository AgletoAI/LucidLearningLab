import type { ComponentChildren } from 'preact';
import { useEffect, useRef, useState } from 'preact/hooks';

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
            {t} ✕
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

export function HoldButton(p: { seconds: number; onDone: () => void; children: ComponentChildren; class?: string }) {
  const [progress, setProgress] = useState(0);
  const [timer, setTimer] = useState<number | null>(null);
  const live = useRef<number | null>(null);
  // Leaving the screen mid-hold must not leave a timer running.
  useEffect(() => () => { if (live.current) window.clearInterval(live.current); }, []);
  const start = () => {
    if (live.current) return; // already holding (a second finger or key repeat)
    const t0 = Date.now();
    const id = window.setInterval(() => {
      const v = (Date.now() - t0) / (p.seconds * 1000);
      setProgress(v);
      if (v >= 1) { window.clearInterval(id); live.current = null; setTimer(null); setProgress(0); p.onDone(); }
    }, 50);
    live.current = id;
    setTimer(id);
  };
  const cancel = () => { if (live.current) window.clearInterval(live.current); live.current = null; setTimer(null); setProgress(0); };
  return (
    <button type="button" class={`btn ${p.class ?? ''}`} onPointerDown={start} onPointerUp={cancel} onPointerLeave={cancel} onPointerCancel={cancel}
      onKeyDown={(e) => { if ((e.key === 'Enter' || e.key === ' ') && !e.repeat && !timer) { e.preventDefault(); start(); } }}
      onKeyUp={(e) => { if (e.key === 'Enter' || e.key === ' ') cancel(); }}
      onContextMenu={(e) => e.preventDefault()}
      style={progress ? `background: linear-gradient(90deg, rgba(124,108,255,.5) ${progress * 100}%, transparent 0)` : ''}>
      {p.children}
    </button>
  );
}

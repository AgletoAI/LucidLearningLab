import { useEffect, useRef, useState } from 'preact/hooks';
import { TopBar } from '../app';
import { dreamsigns, tagSuggestions } from '../engine/protocol';
import { dateKey } from '../engine/time';
import { deleteAudio } from '../db';
import { newId, useStore } from '../store';
import { MARKERS, type Dream, type Lucidity, type Marker } from '../types';
import { Card, Field, Segmented, TagInput } from '../ui/kit';
import { Recorder } from '../ui/Recorder';

export const LUCIDITY_LABEL: Record<Lucidity, string> = {
  0: 'Not lucid',
  1: 'Brief moment',
  2: 'Clearly lucid',
  3: 'Long & stable',
};

export const MARKER_LABEL: Record<Marker, string> = {
  questioned: 'I questioned if it was a dream',
  'dreamt-of-ld': 'Dreamt about lucid dreaming',
  'rc-in-dream': 'Did a reality check in the dream',
  'false-awakening': 'Dreamt I woke up',
  lrlr: 'Did the eye signal',
  'heard-cue': 'Heard the sound cue in the dream',
  nightmare: 'Nightmare',
  'sleep-paralysis': 'Sleep paralysis',
};

export function Capture(p: { id: string | null }) {
  const [data] = useStore();
  const existing = p.id ? data.dreams.find((d) => d.id === p.id) : undefined;
  return (
    <div>
      <TopBar title={existing ? 'Dream' : 'Record a dream'} back={existing ? 'journal' : 'today'} />
      <DreamForm existing={existing} onDone={() => { location.hash = existing ? '#/journal' : '#/today'; }} />
    </div>
  );
}

/** Shared by the Capture screen and Night mode. `compact` hides the detail fields for half-asleep use. */
export function DreamForm(p: { existing?: Dream; onDone: () => void; compact?: boolean; afterWbtb?: boolean; autoRecord?: boolean }) {
  const [data, store] = useStore();
  const today = dateKey(new Date());
  const wbtbToday = data.nights.some((n) => n.date === today && n.wbtbDone);
  const [d, setD] = useState<Dream>(p.existing ?? {
    id: newId(), date: today, createdAt: new Date().toISOString(), title: '', text: '', audioId: null,
    lucidity: 0, markers: [], tags: [], afterWbtb: p.afterWbtb ?? wbtbToday,
  });
  const [more, setMore] = useState(!p.compact);
  const set = (patch: Partial<Dream>) => setD({ ...d, ...patch });
  // Recordings made on this screen. A removed or replaced one, or one never saved, is deleted from the
  // device (otherwise "remove" would only hide it and the audio would sit in storage).
  const created = useRef(new Set<string>());
  const saved = useRef(false);
  useEffect(() => () => { if (!saved.current) created.current.forEach((id) => void deleteAudio(id)); }, []);
  const setAudio = (audioId: string | null) => { if (audioId) created.current.add(audioId); set({ audioId }); };
  const allTags = [...new Set(data.dreams.flatMap((x) => x.tags))].sort();
  const signs = dreamsigns(data.dreams).map((s) => s.tag);
  const suggestions = tagSuggestions(signs, allTags);
  const empty = !d.text.trim() && !d.audioId && !d.title.trim();

  const save = async () => {
    await store.saveDream({ ...d, title: d.title.trim() || d.text.trim().split(/\s+/).slice(0, 6).join(' ') });
    saved.current = true;
    for (const id of created.current) if (id !== d.audioId) await deleteAudio(id);
    if (p.existing?.audioId && p.existing.audioId !== d.audioId) await deleteAudio(p.existing.audioId);
    p.onDone();
  };

  return (
    <div>
      <Card>
        <Recorder audioId={d.audioId} onChange={setAudio} autoStart={p.autoRecord} />
        <Field label="What happened? Fragments and feelings count.">
          <textarea value={d.text} placeholder="I was in…" onInput={(e) => set({ text: (e.target as HTMLTextAreaElement).value })} />
        </Field>
        <Field group label="Were you lucid?">
          <Segmented<Lucidity> value={d.lucidity} onChange={(v) => set({ lucidity: v })}
            options={([0, 1, 2, 3] as Lucidity[]).map((v) => ({ value: v, label: LUCIDITY_LABEL[v] }))} />
        </Field>
        {!more && <button class="btn ghost block" onClick={() => setMore(true)}>More details (tags, markers)…</button>}
      </Card>

      {more && (
        <Card>
          <Field label="Title (optional)">
            <input type="text" value={d.title} onInput={(e) => set({ title: (e.target as HTMLInputElement).value })} />
          </Field>
          <Field group label="Did any of these happen?">
            <div class="chips">
              {MARKERS.map((m) => (
                <button type="button" class="chip" key={m} aria-pressed={d.markers.includes(m)}
                  onClick={() => set({ markers: d.markers.includes(m) ? d.markers.filter((x) => x !== m) : [...d.markers, m] })}>
                  {MARKER_LABEL[m]}
                </button>
              ))}
            </div>
          </Field>
          <Field group label="Tags" hint="People, places, emotions, impossible things. Repeated tags become your dreamsigns.">
            <TagInput value={d.tags} suggestions={suggestions} onChange={(tags) => set({ tags })} />
          </Field>
          <div class="row">
            <div class="grow"><Field label="Morning of"><input type="date" value={d.date} max={today} onInput={(e) => set({ date: (e.target as HTMLInputElement).value })} /></Field></div>
            <label class="check grow"><input type="checkbox" checked={d.afterWbtb} onChange={(e) => set({ afterWbtb: (e.target as HTMLInputElement).checked })} /><span>After a wake-up session</span></label>
          </div>
        </Card>
      )}

      <div class="stack">
        <button class="btn big primary" disabled={empty} onClick={save}>Save dream</button>
        {p.existing && (
          <button class="btn danger block" onClick={async () => {
            if (confirm('Delete this dream permanently?')) { await store.deleteDream(d.id); p.onDone(); }
          }}>Delete</button>
        )}
      </div>
    </div>
  );
}

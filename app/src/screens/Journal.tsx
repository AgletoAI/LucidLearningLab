import { useState } from 'preact/hooks';
import { TopBar } from '../app';
import { dreamsigns } from '../engine/protocol';
import { parseKey } from '../engine/time';
import { useStore } from '../store';
import { Card } from '../ui/kit';
import { Icon } from '../ui/icons';
import { LUCIDITY_LABEL } from './Capture';

const fmt = (key: string) => parseKey(key).toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' });

export function Journal() {
  const [data] = useStore();
  const [q, setQ] = useState('');
  const signs = dreamsigns(data.dreams).slice(0, 12);
  const needle = q.trim().toLowerCase();
  const list = [...data.dreams]
    .filter((d) => !needle || `${d.title} ${d.text} ${d.tags.join(' ')}`.toLowerCase().includes(needle))
    .sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt));

  return (
    <div>
      <TopBar title="Dream journal" />
      <a class="btn big primary" href="#/capture">Record a dream</a>

      <Card title="Your dreamsigns">
        {signs.length ? (
          <>
            <p class="small muted">Things that keep appearing in your dreams. When you notice them, check whether you're dreaming. They also drive your reality-check prompts and MILD practice.</p>
            <div class="chips">{signs.map((s) => <button class="chip" key={s.tag} onClick={() => setQ(s.tag)}>{s.tag} · {s.count}</button>)}</div>
          </>
        ) : <p class="small muted">Tag your dreams (people, places, feelings, impossible things). Anything that appears twice becomes a dreamsign.</p>}
      </Card>

      <input type="search" placeholder="Search dreams…" value={q} onInput={(e) => setQ((e.target as HTMLInputElement).value)} />

      <Card>
        {list.length === 0 && <p class="muted">{data.dreams.length ? 'No matches.' : 'No dreams yet. Tomorrow morning: keep still, replay, record.'}</p>}
        {list.map((d) => (
          <a class="list-item" key={d.id} href={`#/capture/${d.id}`}>
            <div class="row spread">
              <b>{d.title || 'Untitled dream'}</b>
              {d.lucidity > 0 && <span class="badge good"><Icon name="mark" size={14} class="inline" />{LUCIDITY_LABEL[d.lucidity]}</span>}
            </div>
            <div class="small muted">{fmt(d.date)}{d.audioId && <> · <Icon name="mic" size={14} /><span class="sr-only"> voice note</span></>}{d.afterWbtb ? ' · after wake-up' : ''}{d.tags.length ? ` · ${d.tags.slice(0, 4).join(', ')}` : ''}</div>
          </a>
        ))}
      </Card>
    </div>
  );
}

/**
 * Weekly journal review (protocol Phase 1, research/03 "Review the journal
 * weekly"). Tag the week's dreams so repeats surface as dreamsigns, which then
 * drive MILD targets, reality-check prompts and the evening "watch for" list.
 */
import { useMemo, useState } from 'preact/hooks';
import { go, TopBar } from '../app';
import { dreamsigns, untaggedThisWeek, weekSummary } from '../engine/protocol';
import { shareText } from '../platform/backup';
import { dateKey } from '../engine/time';
import { useStore } from '../store';
import { Card, TagInput } from '../ui/kit';

export function Review() {
  const [data, store] = useStore();
  const today = dateKey(new Date());
  // Fixed at the start, so saving tags doesn't reshuffle the list.
  const queue = useMemo(() => untaggedThisWeek(data.dreams, today), []);
  const [i, setI] = useState(0);
  const [tags, setTags] = useState<string[]>([]);
  const [sent, setSent] = useState<'shared' | 'copied' | null>(null);
  const suggestions = useMemo(
    () => [...new Set([...dreamsigns(data.dreams, 1).map((x) => x.tag)])].slice(0, 12),
    [data.dreams],
  );
  const finish = async () => { await store.setState({ lastReview: today }); go('today'); };
  const next = async (save: boolean) => {
    const d = queue[i];
    if (save && d && tags.length) await store.saveDream({ ...d, tags });
    setTags([]);
    setI(i + 1);
  };

  if (i >= queue.length) {
    const signs = dreamsigns(data.dreams).slice(0, 6);
    return (
      <div>
        <TopBar title="Weekly review" back="today" />
        <Card title="Your dreamsigns">
          {signs.length ? (
            <>
              <p class="small">Things that keep turning up in your dreams. Seeing one is your cue to ask: am I dreaming?</p>
              <ul>{signs.map((s) => <li key={s.tag}><b>{s.tag}</b> <span class="muted small">· {s.count} dreams</span></li>)}</ul>
              <p class="small muted">The app now uses these for your MILD practice, your reality-check prompts and your evening routine.</p>
            </>
          ) : (
            <p class="small">No repeats yet. A tag becomes a dreamsign once it shows up in two dreams. Keep tagging and they'll appear.</p>
          )}
        </Card>
        {data.profile?.buddy.trim() && (
          <Card title="Tell your buddy">
            <p class="small">{weekSummary(data, today)}</p>
            <button class="btn block" onClick={async () => {
              const r = await shareText(weekSummary(data, today));
              if (r !== 'cancelled') setSent(r);
            }}>{sent === 'copied' ? 'Copied — paste it to ' : sent === 'shared' ? 'Sent to ' : 'Send to '}{data.profile.buddy.trim()}</button>
            <p class="small muted">Optional. The app never contacts anyone; you choose where it goes.</p>
          </Card>
        )}
        <button class="btn block primary" onClick={finish}>Done</button>
      </div>
    );
  }

  const d = queue[i];
  return (
    <div>
      <TopBar title="Weekly review" back="today" />
      <p class="small muted">Dream {i + 1} of {queue.length} from this week · about a minute each</p>
      <Card title={d.date}>
        <p style="white-space:pre-wrap">{d.text.trim() || '🎙 Voice note (listen in the Journal)'}</p>
      </Card>
      <Card title="Who, where, and what was odd?">
        <p class="small muted">A few words each: people, places, feelings, impossible things. Repeats become your dreamsigns.</p>
        <TagInput value={tags} suggestions={suggestions} onChange={setTags} />
        <div class="row" style="margin-top:12px">
          <button class="btn primary" onClick={() => next(true)}>{tags.length ? 'Save and next' : 'Next'}</button>
          <button class="btn ghost" onClick={finish}>Finish for this week</button>
        </div>
      </Card>
    </div>
  );
}

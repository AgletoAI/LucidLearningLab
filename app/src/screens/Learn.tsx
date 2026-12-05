import type { JSX } from 'preact';
import { TopBar } from '../app';
import { LESSONS } from '../content/lessons';
import { Card } from '../ui/kit';

function render(lines: string[]) {
  const out: JSX.Element[] = [];
  let list: string[] = [];
  const flush = (k: number) => {
    if (list.length) out.push(<ul key={`u${k}`}>{list.map((l, i) => <li key={i}>{l}</li>)}</ul>);
    list = [];
  };
  lines.forEach((l, k) => {
    if (l.startsWith('- ')) { list.push(l.slice(2)); return; }
    flush(k);
    out.push(l.startsWith('## ') ? <h3 key={k}>{l.slice(3)}</h3> : <p key={k}>{l}</p>);
  });
  flush(lines.length);
  return out;
}

export function Learn(p: { id: string | null }) {
  const lesson = p.id ? LESSONS.find((l) => l.id === p.id) : null;
  if (lesson) {
    const idx = LESSONS.indexOf(lesson);
    const next = LESSONS[idx + 1];
    return (
      <div>
        <TopBar title={lesson.title} back="learn" />
        <span class="badge">Evidence: {lesson.evidence}</span>
        <Card><div class="lesson">{render(lesson.body)}</div></Card>
        {next && <a class="btn block" href={`#/learn/${next.id}`}>Next: {next.title} →</a>}
      </div>
    );
  }
  return (
    <div>
      <TopBar title="Learn" />
      <p class="small muted">Short, honest lessons drawn from the research. Each one says how strong the evidence is.</p>
      <Card>
        {LESSONS.map((l, i) => (
          <a class="list-item" key={l.id} href={`#/learn/${l.id}`}>
            <div class="row spread"><b>{i + 1}. {l.title}</b><span class="small muted">{l.minutes} min</span></div>
            <div class="small muted">Evidence: {l.evidence}</div>
          </a>
        ))}
      </Card>
    </div>
  );
}

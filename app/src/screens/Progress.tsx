import { TopBar } from '../app';
import { captureDays, captureRate, chainLength, experimentResult, milestones, onsetAssistEffect, RULES, seedStats } from '../engine/protocol';
import { addDays, dateKey, parseKey } from '../engine/time';
import { useStore } from '../store';
import { Card } from '../ui/kit';
import { PHASE_LABEL } from './Today';

/** Dreams and lucid dreams per week, last 8 weeks — a plain SVG chart, no chart library. */
function WeeklyChart(p: { weeks: { label: string; dreams: number; lucid: number }[] }) {
  const max = Math.max(3, ...p.weeks.map((w) => w.dreams));
  const W = 320, H = 130, bw = W / p.weeks.length;
  return (
    <svg class="bar-chart" viewBox={`0 0 ${W} ${H + 18}`} role="img"
      aria-label={`Dreams and lucid dreams per week, last ${p.weeks.length} weeks: ${p.weeks.map((w) => `${w.label} ${w.dreams} dreams, ${w.lucid} lucid`).join('; ')}`}>
      {p.weeks.map((w, i) => {
        const h = (w.dreams / max) * H;
        const lh = (w.lucid / max) * H;
        return (
          <g key={w.label}>
            <rect x={i * bw + 6} y={H - h} width={bw - 12} height={h} rx="4" class="bar-dreams"><title>{`${w.dreams} dreams`}</title></rect>
            <rect x={i * bw + 6} y={H - lh} width={bw - 12} height={lh} rx="4" class="bar-lucid"><title>{`${w.lucid} lucid`}</title></rect>
            <text x={i * bw + bw / 2} y={H + 14} class="bar-label" font-size="10" text-anchor="middle">{w.label}</text>
          </g>
        );
      })}
      <line x1="0" x2={W} y1={H - (RULES.recallTargetPerWeek / max) * H} y2={H - (RULES.recallTargetPerWeek / max) * H} class="bar-target" stroke-dasharray="4 4" />
    </svg>
  );
}

export function Progress() {
  const [data] = useStore();
  const today = dateKey(new Date());
  const days = captureDays(data);
  const weeks = Array.from({ length: 8 }, (_, i) => {
    const end = addDays(today, -7 * (7 - i));
    const start = addDays(end, -6);
    const ds = data.dreams.filter((d) => d.date >= start && d.date <= end);
    return {
      label: parseKey(end).toLocaleDateString(undefined, { day: 'numeric', month: 'short' }),
      dreams: ds.length,
      lucid: ds.filter((d) => d.lucidity >= 1).length,
    };
  });
  const exp = experimentResult(data);
  const seeds = seedStats(data.nights);
  const assist = onsetAssistEffect(data.nights);
  const ms = milestones(data);
  const wbtbDone = data.nights.filter((n) => n.wbtbDone).length;
  const lucidTotal = data.dreams.filter((d) => d.lucidity >= 1).length;

  return (
    <div>
      <TopBar title="Progress" />
      <span class="badge accent">{PHASE_LABEL[data.state.phase]}</span>
      <Card>
        <div class="stats">
          <div class="stat"><b>{data.dreams.length}</b><span>dreams recorded</span></div>
          <div class="stat"><b>{lucidTotal}</b><span>lucid dreams</span></div>
          <div class="stat"><b>{wbtbDone}</b><span>wake-up nights</span></div>
          <div class="stat"><b>{chainLength(days, today)}</b><span>day chain</span></div>
          <div class="stat"><b>{captureRate(days, today, 30)}/30</b><span>mornings logged</span></div>
          <div class="stat"><b>{data.checks.filter((c) => c.completed).length}</b><span>reality checks</span></div>
        </div>
      </Card>

      <Card title="Last 8 weeks">
        {data.dreams.length === 0 && <p class="small muted">Your first bars appear here once you record a dream.</p>}
        <WeeklyChart weeks={weeks} />
        <p class="small muted">Teal: dreams recalled. Gold: lucid. Dashed line: the recall target (3 a week).</p>
      </Card>

      <Card title="Your personal experiment: SSILD vs MILD">
        <p class="small muted">The app alternates techniques on wake-up nights to learn which works better for you.</p>
        <table style="width:100%" class="small">
          <thead><tr><th align="left">Technique</th><th>Nights</th><th>Lucid</th><th>Rate</th></tr></thead>
          <tbody>
            {(['ssild', 'mild'] as const).map((t) => (
              <tr key={t}><td>{t.toUpperCase()}</td><td align="center">{exp[t].nights}</td><td align="center">{exp[t].lucidNights}</td>
                <td align="center">{exp[t].nights ? `${Math.round(exp[t].rate * 100)}%` : '—'}</td></tr>
            ))}
          </tbody>
        </table>
        <p class="small"><b>{exp.message}</b></p>
      </Card>

      {seeds.nights > 0 && (
        <Card title="Dream seeds">
          <p class="small">Your seed showed up on <b>{seeds.appeared} of {seeds.nights}</b> nights you answered{seeds.nights >= 3 ? ` (${Math.round(seeds.rate * 100)}%)` : ''}.</p>
          <p class="small muted">Steering what you dream about is studied in sleep labs and is close kin to lucid dreaming: both start from a pre-sleep intention reaching the dream. Each hit is your own evidence that it does. In one small study (25 people, no control group) people reported feeling more in control of their dreams after a nap with this kind of prompting.</p>
        </Card>
      )}

      {assist && (
        <Card title="Slow breathing: your own result">
          <p class="small">On wake-up nights you took <b>{assist.withAid.mean} min</b> to fall back asleep with the breathing aid ({assist.withAid.nights} nights) and <b>{assist.without.mean} min</b> without ({assist.without.nights} nights).</p>
          <p class="small muted">Not a trial: you only use it on nights you are struggling, so the comparison is biased against it. If it helps, it will still show.</p>
        </Card>
      )}

      <Card title="Milestones">
        {ms.map((m) => (
          <div key={m.id} class={`milestone ${m.done ? 'done' : ''}`}><span class="dot">{m.done ? '✓' : ''}</span>{m.title}</div>
        ))}
      </Card>

      <Card title="How your plan has adapted">
        <ul class="small">
          <li>Wake period: <b>{data.state.wakeMinutes} min</b> (adapts to how fast you fall back asleep).</li>
          <li>Phase since {parseKey(data.state.phaseSince).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })}.</li>
          {data.state.throttleUntil && data.state.throttleUntil >= today && <li>Wake-ups limited to 1/week until {data.state.throttleUntil} (mood or energy dipped).</li>}
        </ul>
      </Card>
    </div>
  );
}

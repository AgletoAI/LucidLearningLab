import { useState } from 'preact/hooks';
import { TopBar } from '../app';
import { SAFETY_QUESTIONS, safetyCheckConcern } from '../engine/protocol';
import { dateKey } from '../engine/time';
import { useStore } from '../store';
import { Card, Segmented } from '../ui/kit';

const SCALE = ['Never', 'Rarely', 'Sometimes', 'Often', 'Very often'];

export function SafetyCheckScreen() {
  const [, store] = useStore();
  const [answers, setAnswers] = useState<number[]>(SAFETY_QUESTIONS.map(() => -1));
  const [result, setResult] = useState<'ok' | 'concern' | null>(null);
  const complete = answers.every((a) => a >= 0);

  const submit = async () => {
    const concern = safetyCheckConcern(answers);
    await store.saveSafety({ date: dateKey(new Date()), answers });
    if (concern) {
      await store.setState({ pausedUntil: 'indefinite', pauseReason: 'Paused after your monthly check-in. Resume in Settings whenever you feel ready.' });
    }
    setResult(concern ? 'concern' : 'ok');
  };

  if (result === 'ok') {
    return (
      <div>
        <TopBar title="Check-in" back="today" />
        <Card title="Thanks — all good">
          <p>Nothing concerning. Keep going. We'll check in again in a month.</p>
          <a class="btn primary block" href="#/today">Back to today</a>
        </Card>
      </div>
    );
  }
  if (result === 'concern') {
    return (
      <div>
        <TopBar title="Check-in" back="today" />
        <Card tone="warn" title="Let's take a break">
          <p>Some of your answers suggest practice might not be suiting you right now. We've paused wake-ups and reminders. Your progress is saved.</p>
          <p>Feeling detached, unreal or anxious about sleep is worth talking about with a doctor or mental-health professional, especially if it continues after a break.</p>
          <p>If you ever feel unsafe, or in crisis, contact your local emergency number or a crisis line straight away.</p>
          <p class="small muted">This check is not a diagnosis. You can resume in Settings whenever you choose.</p>
          <a class="btn primary block" href="#/today">OK</a>
        </Card>
      </div>
    );
  }
  return (
    <div>
      <TopBar title="Monthly check-in" back="today" />
      <p class="small muted">In the past two weeks, how often have you… (Your answers stay on this device.)</p>
      {SAFETY_QUESTIONS.map((q, i) => (
        <Card key={q}>
          <p>{q}</p>
          <Segmented value={answers[i]} onChange={(v) => setAnswers(answers.map((a, k) => (k === i ? v : a)))}
            options={SCALE.map((label, value) => ({ value, label }))} />
        </Card>
      ))}
      <button class="btn big primary" disabled={!complete} onClick={submit}>Finish</button>
    </div>
  );
}

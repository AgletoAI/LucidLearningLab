import { useState } from 'preact/hooks';
import { TopBar } from '../app';
import { realityPrompt } from '../engine/protocol';
import { useStore } from '../store';
import { Card } from '../ui/kit';

/**
 * A mindful reality check. Rote checks train nothing (02-induction-techniques),
 * so the screen walks through a real moment of questioning.
 */
export function RealityCheck() {
  const [data, store] = useStore();
  const [seed] = useState(() => Math.floor(Math.random() * 1000));
  const [step, setStep] = useState(0);
  const prompt = realityPrompt(data.dreams, seed);
  const steps = [
    { title: 'Stop', body: 'Pause whatever you are doing. Take one slow breath.' },
    { title: 'Test', body: prompt },
    { title: 'Question', body: 'Ask seriously: "Am I dreaming right now?" How do you know? Look for anything odd — light, text, people, how you got here.' },
    { title: 'Imagine', body: 'Picture realising, right now, that this is a dream. What would you do first? (Start with the eye signal: left, right, left, right.)' },
  ];
  const done = step >= steps.length;
  return (
    <div>
      <TopBar title="Reality check" back="today" />
      {!done ? (
        <Card tone="highlight" title={`${step + 1}. ${steps[step].title}`}>
          <p style="font-size:1.15rem;line-height:1.5">{steps[step].body}</p>
          <button class="btn big primary" onClick={() => setStep(step + 1)}>{step < steps.length - 1 ? 'Next' : 'Done'}</button>
        </Card>
      ) : (
        <Card title="Nice">
          <p>Checks like this, done with real curiosity, build the habit of noticing — the same habit that makes you notice inside a dream.</p>
          <button class="btn primary block" onClick={async () => {
            await store.logCheck({ at: new Date().toISOString(), prompt, completed: true });
            location.hash = '#/today';
          }}>Log it</button>
        </Card>
      )}
    </div>
  );
}

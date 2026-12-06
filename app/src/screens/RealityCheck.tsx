import { useState } from 'preact/hooks';
import { TopBar } from '../app';
import { lucidityCue, unlockAudio } from '../audio/tones';
import { cuePairingsThisWeek, realityPrompt } from '../engine/protocol';
import { dateKey } from '../engine/time';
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
  // With sound cues on, the check starts with the cue: spaced daytime pairing of the
  // sound with the checking mindset builds the association that bedtime and REM cues use (research/12).
  const cueOn = !!data.profile?.cue.enabled;
  const [paired, setPaired] = useState(false);
  const [cuePlayed, setCuePlayed] = useState(false);
  const prompt = realityPrompt(data.dreams, seed);
  const noImagery = !!data.profile?.noImagery;
  const steps = [
    { title: 'Stop', body: 'Pause whatever you are doing. Take one slow breath.' },
    { title: 'Test', body: prompt },
    { title: 'Question', body: 'Ask seriously: "Am I dreaming right now?" How do you know? Look for anything odd — light, text, people, how you got here.' },
    { title: 'Imagine', body: `${noImagery ? 'Imagine the feeling of realising' : 'Picture realising'}, right now, that this is a dream. What would you do first? (Start with the eye signal: left, right, left, right.)` },
  ];
  const done = step >= steps.length;
  const week = cuePairingsThisWeek(data.checks, dateKey(new Date()));
  return (
    <div>
      <TopBar title="Reality check" back="today" />
      {cueOn && !paired && !done ? (
        <Card tone="highlight" title="Your cue">
          <p style="font-size:1.1rem">Play your sound, then check. Hearing it here, awake, is what teaches your mind to react to it in a dream.</p>
          <button class="btn big primary" onClick={() => { unlockAudio(); lucidityCue(data.profile!.cue.volume); setCuePlayed(true); setPaired(true); }}>▶ Play the cue and begin</button>
          <button class="btn ghost" onClick={() => setPaired(true)}>Check without the sound</button>
        </Card>
      ) : !done ? (
        <Card tone="highlight" title={`${step + 1}. ${steps[step].title}`}>
          <p style="font-size:1.15rem;line-height:1.5">{steps[step].body}</p>
          <button class="btn big primary" onClick={() => setStep(step + 1)}>{step < steps.length - 1 ? 'Next' : 'Done'}</button>
        </Card>
      ) : (
        <Card title="Nice">
          <p>Checks like this, done with real curiosity, build the habit of noticing — the same habit that makes you notice inside a dream.</p>
          {cueOn && <p class="small muted">Cue-paired checks this week: <b>{week + (cuePlayed ? 1 : 0)}</b>. Spread them across days; spaced practice sticks better than one long session.</p>}
          <button class="btn primary block" onClick={async () => {
            await store.logCheck({ at: new Date().toISOString(), prompt, completed: true, cue: cuePlayed ? true : undefined });
            location.hash = '#/today';
          }}>Log it</button>
        </Card>
      )}
    </div>
  );
}

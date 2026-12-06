import type { Step } from '../audio/speech';

/**
 * SSILD (Senses-Initiated Lucid Dream; Zhang 2013; tested in ILDIS 2020):
 * ~4–6 quick cycles of sight → sound → touch, then ~3–4 slow cycles, then let go.
 */
export function ssildScript(): Step[] {
  const steps: Step[] = [
    { say: 'Lie comfortably and keep your eyes closed. There is nothing to achieve. Just notice.' },
    { pause: 2 },
    { say: 'First, a few quick rounds. A couple of seconds on each sense.' },
  ];
  for (let i = 0; i < 4; i++) {
    steps.push({ say: 'Sight.', tone: 'sight' }, { pause: 3 }, { say: 'Sound.', tone: 'sound' }, { pause: 3 }, { say: 'Body.', tone: 'body' }, { pause: 3 });
  }
  steps.push(
    { say: 'Now slower rounds. Take your time with each sense.' },
    { say: 'Sight. Notice the darkness behind your eyelids. Any colours, shapes or patterns. Do not look for anything, just watch.', tone: 'sight' },
    { pause: 25 },
    { say: 'Sound. Notice any sounds around you, or inside your head. Your breathing.', tone: 'sound' },
    { pause: 25 },
    { say: 'Body. Notice weight, warmth, tingling, the bed beneath you.', tone: 'body' },
    { pause: 25 },
  );
  for (let i = 0; i < 2; i++) {
    steps.push({ say: 'Sight.', tone: 'sight' }, { pause: 30 }, { say: 'Sound.', tone: 'sound' }, { pause: 30 }, { say: 'Body.', tone: 'body' }, { pause: 30 });
  }
  steps.push(
    { say: 'Now let go completely. Fall asleep however you usually do. If anything strange happens, remember: you might be dreaming.' },
  );
  return steps;
}

/**
 * MILD (LaBerge): recall the dream, find the dreamsign, set the intention
 * "Next time I'm dreaming, I will remember I'm dreaming", visualise becoming
 * lucid, repeat until asleep.
 */
export function mildScript(dreamsign: string | null, goal?: string | null, noImagery = false): Step[] {
  // For people who do not picture things (research/13): words and feelings instead of pictures.
  if (noImagery) return mildScriptNoImagery(dreamsign, goal);
  const sign = dreamsign
    ? `If you can't recall a dream, picture a dream with ${dreamsign} in it.`
    : 'If you cannot recall one, picture any recent dream, or a dream you would like to have.';
  return [
    { say: 'Lie comfortably. Bring back the dream you just woke from. Replay it from the start, in as much detail as you can.' },
    { pause: 30 },
    { say: sign },
    { pause: 5 },
    { say: 'Find the moment where something was odd. Something that could have told you it was a dream. That is your dreamsign.' },
    { pause: 15 },
    { say: 'Now say to yourself, and really mean it: Next time I am dreaming, I will remember I am dreaming.' },
    { pause: 10 },
    { say: 'Imagine you are back in that dream. You see the dreamsign. You realise: this is a dream. I am dreaming.' },
    { pause: 15 },
    { say: 'Imagine looking all the way left, then all the way right, twice. Your signal that you are lucid.' },
    { pause: 10 },
    ...(goal ? [
      { say: `Then see yourself doing what you decided: ${goal}. Calm, unhurried, as if you had all night.` } as Step,
      { pause: 12 } as Step,
    ] : []),
    { say: 'Next time I am dreaming, I will remember I am dreaming.' },
    { pause: 20 },
    { say: 'See yourself becoming lucid again. Calm, clear, aware.' },
    { pause: 20 },
    { say: 'Keep repeating the intention and the picture, gently, until you drift off. Next time I am dreaming, I will remember I am dreaming.' },
  ];
}

/** MILD without pictures: recall by feeling, sound and story; the intention is the same. */
function mildScriptNoImagery(dreamsign: string | null, goal?: string | null): Step[] {
  const sign = dreamsign
    ? `If you can't recall a dream, think of a dream with ${dreamsign} in it, and what it felt like.`
    : 'If you cannot recall one, think of any recent dream, or one you would like to have, and what it would feel like.';
  return [
    { say: 'Lie comfortably. Bring back the dream you just woke from. You do not need pictures. Recall it as a story: what happened, what it felt like, what you heard.' },
    { pause: 30 },
    { say: sign },
    { pause: 5 },
    { say: 'Find the moment where something was odd. Something that could have told you it was a dream. That is your dreamsign.' },
    { pause: 15 },
    { say: 'Now say to yourself, and really mean it: Next time I am dreaming, I will remember I am dreaming.' },
    { pause: 10 },
    { say: 'Feel yourself back in that dream. You notice the dreamsign, and you know: this is a dream. I am dreaming.' },
    { pause: 15 },
    { say: 'Feel your eyes move all the way left, then all the way right, twice. Your signal that you are lucid.' },
    { pause: 10 },
    ...(goal ? [
      { say: `Then feel yourself doing what you decided: ${goal}. Calm, unhurried, as if you had all night.` } as Step,
      { pause: 12 } as Step,
    ] : []),
    { say: 'Next time I am dreaming, I will remember I am dreaming.' },
    { pause: 20 },
    { say: 'Know yourself becoming lucid again. Calm, clear, aware.' },
    { pause: 20 },
    { say: 'Keep repeating the intention and the feeling, gently, until you drift off. Next time I am dreaming, I will remember I am dreaming.' },
  ];
}

/**
 * The end of a guided technique when the user has set a dream seed: a short
 * sleep-onset incubation (research/12; Haar Horowitz 2026, Bellaiche 2024).
 * The seed is also the thing to recognise: seeing it is the cue to check.
 */
export function seedTail(seed: string | null | undefined, noImagery = false): Step[] {
  const t = seed?.trim();
  if (!t) return [];
  return [
    { pause: 6 },
    { say: `As you drift off, hold a light ${noImagery ? 'sense' : 'picture'} of ${t}. Expect to meet it in your dream.` },
    { pause: 8 },
    { say: `When you see ${t}, that is your cue to stop and ask: am I dreaming?` },
  ];
}

/** The soft prompt replayed around sleep onset after the wake-up (Dormio Light used "Remember to think of ..."). */
export function seedPromptText(seed: string): string {
  return `Remember to think of ${seed.trim()}. When you see it, stop and ask: am I dreaming?`;
}

/**
 * Bedtime reality-check training paired with the lucidity cue (TLR-lite;
 * research/05). Each round: the cue, then a real check, the nasal-breathing
 * test (ILDIS "RT Breath") and "How did I get here?", plus one rotating prompt.
 * The prompts vary because rote checks do nothing (research/02). The same cue
 * is replayed during sleep to reactivate this mindset.
 */
export const CUE_TRAINING_ROUNDS = 8;

const ROTATING = [
  'Look around. Is anything here odd, or impossible?',
  'Look at your hands. Count your fingers.',
  'What were you doing an hour ago? Does the story hold together?',
  'Read something nearby, look away, and read it again. Did it change?',
  'Notice how your body feels. Is anything strange?',
  'If this were a dream, what would be different right now?',
  'Listen. Where are the sounds coming from?',
  'Picture where you are in your home. Does it match what you see?',
];

export function realityCueScript(rounds = CUE_TRAINING_ROUNDS): Step[] {
  const steps: Step[] = [
    { say: 'This sound is your reminder. Every time you hear it, you will check whether you are dreaming.' },
    { say: 'Let\'s practise it a few times. Sit up, eyes open.' },
    { pause: 2 },
    // A short open-awareness warm-up before the checks (research/13: open-monitoring practice is linked to lucid dreaming; a small trial used it before metacognitive practice).
    { say: 'First, a minute of open attention. Let your eyes rest. Notice the sounds around you, the feeling of your body, thoughts coming and going. Follow nothing. Just notice.' },
    { pause: 40 },
  ];
  for (let i = 0; i < rounds; i++) {
    steps.push(
      { cue: true },
      { say: i === 0 ? 'The sound. Pinch your nose closed and try to breathe in through it.' : 'Pinch your nose and try to breathe in.' },
      { pause: 4 },
      { say: i === 0 ? 'If air flows through a pinched nose, you are dreaming.' : 'Does air get through?' },
      { pause: 2 },
      { say: i === 0 ? 'Now ask: how did I get here? Trace back the last few minutes.' : 'How did I get here?' },
      { pause: 5 },
      { say: ROTATING[i % ROTATING.length] },
      { pause: 5 },
      { say: i === rounds - 1 ? 'Am I dreaming? Not this time. But when you hear this sound tonight, you will ask again, and the answer may be yes.' : 'Am I dreaming? Answer honestly.' },
      { pause: 3 },
    );
  }
  steps.push(
    { say: 'Now lie down, lights off. Later tonight the same sound will play, very softly, while you dream.' },
    { say: 'When you hear it: pinch your nose, and ask how you got here.' },
    { cue: true },
  );
  return steps;
}

/** Rough length of a guided script in seconds: its pauses plus ~3 s per spoken line. */
export function scriptSeconds(steps: Step[]): number {
  return steps.reduce((t, st) => t + ('pause' in st ? st.pause : 'say' in st ? 3 : 'cue' in st ? 2 : 1), 0);
}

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
    steps.push({ say: 'Sight.' }, { pause: 3 }, { say: 'Sound.' }, { pause: 3 }, { say: 'Body.' }, { pause: 3 });
  }
  steps.push(
    { say: 'Now slower rounds. Take your time with each sense.' },
    { say: 'Sight. Notice the darkness behind your eyelids. Any colours, shapes or patterns. Do not look for anything, just watch.' },
    { pause: 25 },
    { say: 'Sound. Notice any sounds around you, or inside your head. Your breathing.' },
    { pause: 25 },
    { say: 'Body. Notice weight, warmth, tingling, the bed beneath you.' },
    { pause: 25 },
  );
  for (let i = 0; i < 2; i++) {
    steps.push({ say: 'Sight.' }, { pause: 30 }, { say: 'Sound.' }, { pause: 30 }, { say: 'Body.' }, { pause: 30 });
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
export function mildScript(dreamsign: string | null): Step[] {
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
    { say: 'Next time I am dreaming, I will remember I am dreaming.' },
    { pause: 20 },
    { say: 'See yourself becoming lucid again. Calm, clear, aware.' },
    { pause: 20 },
    { say: 'Keep repeating the intention and the picture, gently, until you drift off. Next time I am dreaming, I will remember I am dreaming.' },
  ];
}

/** Pre-sleep cue training (TLR-lite; Konkoly et al. 2024). The cue plays at each chime. */
export function cueTrainingScript(): Step[] {
  return [
    { say: 'This sound will be your reminder. Whenever you hear it, ask yourself: am I dreaming?' },
    { chime: true },
    { pause: 4 },
    { say: 'Notice what you see, hear and feel. Is anything strange? Could this be a dream?' },
    { pause: 6 },
    { say: 'Later tonight you may hear this sound while you sleep. When you do, notice that you are dreaming.' },
    { chime: true },
    { pause: 4 },
    { say: 'Am I dreaming? Look around. Check carefully.' },
    { pause: 8 },
    { chime: true },
    { pause: 4 },
    { say: 'Good. When you hear the sound, you will remember that you are dreaming.' },
  ];
}

/** Rough length of a guided script in seconds: its pauses plus ~3 s per spoken line. */
export function scriptSeconds(steps: Step[]): number {
  return steps.reduce((t, st) => t + ('pause' in st ? st.pause : 'say' in st ? 3 : 1), 0);
}

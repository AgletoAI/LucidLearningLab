import { describe, expect, it } from 'vitest';
import { CUE_TRAINING_ROUNDS, mildScript, realityCueScript, scriptSeconds, ssildScript } from './scripts';

describe('guided scripts', () => {
  it('SSILD lasts a few minutes (short enough to fall asleep in)', () => {
    const s = scriptSeconds(ssildScript());
    expect(s).toBeGreaterThan(4 * 60);
    expect(s).toBeLessThan(10 * 60);
  });
  it('MILD falls back to a dreamsign when no dream is recalled', () => {
    expect(mildScript('school').some((st) => 'say' in st && st.say.includes('school'))).toBe(true);
  });
  it('cue training: 8 rounds, each a cue then a nose pinch and "how did I get here?"', () => {
    const steps = realityCueScript();
    const cues = steps.map((st, i) => ('cue' in st ? i : -1)).filter((i) => i >= 0);
    expect(CUE_TRAINING_ROUNDS).toBe(8);
    expect(cues.length).toBe(CUE_TRAINING_ROUNDS + 1); // + one at lights out
    for (const i of cues.slice(0, -1)) {
      const round = steps.slice(i, i + 8).filter((st) => 'say' in st).map((st) => ('say' in st ? st.say : ''));
      expect(round.some((t) => /pinch your nose/i.test(t))).toBe(true);
      expect(round.some((t) => /how did I get here/i.test(t))).toBe(true);
    }
    const s = scriptSeconds(steps);
    expect(s).toBeGreaterThan(3 * 60);
    expect(s).toBeLessThan(8 * 60);
  });
});

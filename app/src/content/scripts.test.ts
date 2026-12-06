import { describe, expect, it } from 'vitest';
import { CUE_TRAINING_ROUNDS, mildScript, realityCueScript, scriptSeconds, seedPromptText, seedTail, ssildScript } from './scripts';

describe('guided scripts', () => {
  it('SSILD lasts a few minutes (short enough to fall asleep in)', () => {
    const s = scriptSeconds(ssildScript());
    expect(s).toBeGreaterThan(4 * 60);
    expect(s).toBeLessThan(10 * 60);
  });
  it('every SSILD sense line has its own tone, so a voiceless device can still say which sense', () => {
    const senses = ssildScript().filter((st) => 'say' in st && /^(Sight|Sound|Body)\b/.test(st.say));
    expect(senses.length).toBe(4 * 3 + 3 + 2 * 3);
    for (const st of senses) {
      const want = 'say' in st ? st.say.split(/[.\s]/)[0].toLowerCase() : '';
      expect('say' in st && st.tone).toBe(want);
    }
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
  it('MILD includes the user\'s first move when they set one', () => {
    expect(mildScript(null, 'fly up and look around').some((st) => 'say' in st && st.say.includes('fly up and look around'))).toBe(true);
    expect(mildScript(null).some((st) => 'say' in st && st.say.includes('what you decided'))).toBe(false);
  });
  it('the dream seed adds a short sleep-onset ending, and nothing when blank', () => {
    expect(seedTail('  ')).toEqual([]);
    expect(seedTail(undefined)).toEqual([]);
    const tail = seedTail('my old school');
    expect(tail.filter((st) => 'say' in st).every((st) => 'say' in st && st.say.includes('my old school'))).toBe(true);
    expect(scriptSeconds(tail)).toBeLessThan(40);
    expect(seedPromptText(' a tree ')).toBe('Remember to think of a tree. When you see it, stop and ask: am I dreaming?');
  });
  it('cue training opens with a short open-awareness minute before the first cue', () => {
    const steps = realityCueScript();
    const firstCue = steps.findIndex((st) => 'cue' in st);
    const before = steps.slice(0, firstCue);
    expect(before.some((st) => 'say' in st && /open attention/i.test(st.say))).toBe(true);
    expect(scriptSeconds(before)).toBeGreaterThan(40);
  });
  it('MILD for people who do not picture things uses words and feelings, with the same intention', () => {
    const words = mildScript('school', 'fly up', true).filter((st) => 'say' in st).map((st) => ('say' in st ? st.say : '')).join(' ');
    expect(words).toMatch(/Next time I am dreaming, I will remember I am dreaming/);
    expect(words).toMatch(/fly up/);
    expect(words).not.toMatch(/\b(picture|imagine|visuali[sz]e|see yourself|you see)\b/i);
    expect(seedTail('a tree', true).some((st) => 'say' in st && /light sense of a tree/.test(st.say))).toBe(true);
    expect(seedTail('a tree').some((st) => 'say' in st && /light picture of a tree/.test(st.say))).toBe(true);
  });
});


describe('wording that must stay honest', () => {
  const said = (steps: ReturnType<typeof realityCueScript>) => steps.filter((st): st is { say: string } => 'say' in st).map((st) => st.say);
  it('never tells the user they will be dreaming; the cue means "ask", not "you are dreaming"', () => {
    const lines = said(realityCueScript()).join(' ');
    expect(lines).not.toMatch(/you will be\.?(\s|$)/);
    expect(lines).toMatch(/answer may be yes/);
    expect(said(seedTail('a tree')).join(' ')).toMatch(/stop and ask: am I dreaming\?/);
  });
});

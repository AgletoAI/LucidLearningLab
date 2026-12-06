import { describe, expect, it } from 'vitest';
import { mildScript, scriptSeconds, ssildScript } from './scripts';

describe('guided scripts', () => {
  it('SSILD lasts a few minutes (short enough to fall asleep in)', () => {
    const s = scriptSeconds(ssildScript());
    expect(s).toBeGreaterThan(4 * 60);
    expect(s).toBeLessThan(10 * 60);
  });
  it('MILD falls back to a dreamsign when no dream is recalled', () => {
    expect(mildScript('school').some((st) => 'say' in st && st.say.includes('school'))).toBe(true);
  });
});

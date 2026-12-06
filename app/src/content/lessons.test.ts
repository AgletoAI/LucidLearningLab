import { describe, expect, it } from 'vitest';
import { LESSON_ORDER } from '../engine/protocol';
import { LESSONS } from './lessons';

describe('lessons', () => {
  it('every lesson suggested on Today exists, and ids are unique', () => {
    const ids = new Set(LESSONS.map((l) => l.id));
    expect(ids.size).toBe(LESSONS.length);
    for (const list of Object.values(LESSON_ORDER)) for (const id of list) expect(ids.has(id), id).toBe(true);
  });

  it('each lesson says how strong its evidence is, and has a body', () => {
    for (const l of LESSONS) {
      expect(l.evidence.trim().length, l.id).toBeGreaterThan(0);
      expect(l.body.length, l.id).toBeGreaterThan(1);
    }
  });
});

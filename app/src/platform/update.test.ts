import { describe, expect, it } from 'vitest';
import { recheckWhenVisible, watchForUpdate, type WorkerContainer } from './update';

function fakeContainer(controller: unknown): WorkerContainer {
  return Object.assign(new EventTarget(), { controller });
}
const change = (c: WorkerContainer) => c.dispatchEvent(new Event('controllerchange'));

describe('watchForUpdate', () => {
  it('ignores the first install: nothing is stale yet', () => {
    const sw = fakeContainer(null);
    let n = 0;
    watchForUpdate(sw, () => n++);
    change(sw);
    expect(n).toBe(0);
  });

  it('reports a new worker taking over a page that already had one', () => {
    const sw = fakeContainer({});
    let n = 0;
    watchForUpdate(sw, () => n++);
    change(sw);
    expect(n).toBe(1);
  });

  it('reports the second update on a page that began without a worker', () => {
    const sw = fakeContainer(null);
    let n = 0;
    watchForUpdate(sw, () => n++);
    change(sw); // first install
    change(sw); // a later release
    expect(n).toBe(1);
  });

  it('stops listening when asked', () => {
    const sw = fakeContainer({});
    let n = 0;
    const stop = watchForUpdate(sw, () => n++);
    stop();
    change(sw);
    expect(n).toBe(0);
  });
});

describe('recheckWhenVisible', () => {
  const setup = (state: 'visible' | 'hidden') => {
    const doc = Object.assign(new EventTarget(), { visibilityState: state }) as unknown as Document;
    let t = 0, calls = 0;
    const stop = recheckWhenVisible({ update: () => { calls++; return Promise.resolve(); } }, doc, () => t);
    return { doc, stop, at: (ms: number) => { t = ms; }, calls: () => calls, show: () => doc.dispatchEvent(new Event('visibilitychange')) };
  };

  it('looks for a release at most once an hour, and only when visible', () => {
    const s = setup('visible');
    s.at(10 * 60_000); s.show();
    expect(s.calls()).toBe(0);
    s.at(61 * 60_000); s.show();
    expect(s.calls()).toBe(1);
    s.at(70 * 60_000); s.show();
    expect(s.calls()).toBe(1);
    s.at(125 * 60_000); s.show();
    expect(s.calls()).toBe(2);
  });

  it('does nothing while hidden', () => {
    const s = setup('hidden');
    s.at(200 * 60_000); s.show();
    expect(s.calls()).toBe(0);
  });
});

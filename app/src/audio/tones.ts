/**
 * All sounds are synthesised on the device with the Web Audio API — no audio
 * files, no downloads.
 */

let ctx: AudioContext | null = null;

export function audio(): AudioContext {
  if (!ctx) ctx = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
}

/** Call from a user tap to unlock audio on mobile browsers. */
export function unlockAudio() {
  const c = audio();
  const o = c.createOscillator();
  const g = c.createGain();
  g.gain.value = 0;
  o.connect(g).connect(c.destination);
  o.start();
  o.stop(c.currentTime + 0.05);
}

function note(freq: number, start: number, dur: number, peak: number, type: OscillatorType = 'sine') {
  const c = audio();
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type;
  o.frequency.value = freq;
  g.gain.setValueAtTime(0.0001, start);
  g.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), start + 0.04);
  g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
  o.connect(g).connect(c.destination);
  o.start(start);
  o.stop(start + dur + 0.05);
}

/** Soft single chime (step changes in guided techniques). */
export function chime(volume = 0.25) {
  const t = audio().currentTime;
  note(660, t, 1.6, volume);
  note(990, t + 0.02, 1.2, volume * 0.4);
}

/**
 * Tone-only guide (no on-device voice): each sense of SSILD has its own sound, so the
 * guide still says which sense to attend to with the eyes closed. Sight is a rising pair,
 * sound a single bell, body one low warm note. Heard in the evening, learned in a minute.
 */
export type SenseTone = 'sight' | 'sound' | 'body';
export function senseTone(kind: SenseTone, volume = 0.25) {
  const t = audio().currentTime;
  if (kind === 'sight') { note(784, t, 0.9, volume); note(1046.5, t + 0.28, 1.1, volume); }
  else if (kind === 'sound') { note(587.33, t, 1.5, volume); note(1174.66, t + 0.02, 1.0, volume * 0.3); }
  else note(329.63, t, 1.8, volume, 'triangle');
}

/** A very soft low tick to pace slow breathing with eyes closed. `high` marks the start of the inhale. */
export function breathTick(high: boolean, volume = 0.05) {
  const t = audio().currentTime;
  note(high ? 240 : 180, t, 0.5, volume);
}

/**
 * The lucidity cue (TLR-lite): a distinctive rising three-note motif that the
 * user learns to associate with "Am I dreaming?" (05-cue-technology).
 */
export function lucidityCue(volume = 0.2) {
  const t = audio().currentTime;
  [523.25, 659.25, 783.99].forEach((f, i) => note(f, t + i * 0.35, 1.1, volume));
}

/**
 * Wake-up alarm: starts quiet and gets louder over ~45 s, repeating until stopped.
 * Gentle start avoids a jolt; escalation makes sure it works.
 */
export function startAlarm(): () => void {
  let stopped = false;
  let level = 0.05;
  const ring = () => {
    if (stopped) return;
    const t = audio().currentTime;
    [880, 1108.73, 1318.51, 1108.73].forEach((f, i) => note(f, t + i * 0.22, 0.5, level, 'triangle'));
    level = Math.min(0.9, level * 1.35);
    timer = window.setTimeout(ring, 2200);
  };
  let timer = window.setTimeout(ring, 0);
  if ('vibrate' in navigator) navigator.vibrate?.([400, 300, 400, 300, 400]);
  return () => {
    stopped = true;
    window.clearTimeout(timer);
    navigator.vibrate?.(0);
  };
}

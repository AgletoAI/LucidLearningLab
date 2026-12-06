/**
 * Guided techniques spoken with ON-DEVICE voices only. Voices that would send
 * text to a cloud service (localService === false) are never used. If no local
 * voice exists, the guide uses chimes instead (11-app-platform).
 */
import { chime, lucidityCue, senseTone, type SenseTone } from './tones';

export function localVoices(): SpeechSynthesisVoice[] {
  if (!('speechSynthesis' in window)) return [];
  return speechSynthesis.getVoices().filter((v) => v.localService && v.lang.toLowerCase().startsWith('en'));
}

export function voicesReady(): Promise<SpeechSynthesisVoice[]> {
  return new Promise((resolve) => {
    if (!('speechSynthesis' in window)) return resolve([]);
    const now = localVoices();
    if (now.length) return resolve(now);
    const done = () => resolve(localVoices());
    speechSynthesis.addEventListener('voiceschanged', done, { once: true });
    setTimeout(done, 1500);
  });
}

export function pickVoice(uri: string | null): SpeechSynthesisVoice | null {
  const vs = localVoices();
  return vs.find((v) => v.voiceURI === uri) ?? vs.find((v) => v.default) ?? vs[0] ?? null;
}

/** A guided script: spoken lines, pauses, and chimes. */
export type Step =
  | { say: string; tone?: SenseTone } // `tone`: what to play instead when there is no voice
  | { pause: number } // seconds
  | { chime: true }
  | { cue: true }; // the lucidity cue (TLR), at the user's cue volume

/** Whether a spoken guide is possible on this device (waits briefly for the voice list to load). */
export async function voiceAvailable(uri: string | null): Promise<boolean> {
  await voicesReady();
  return pickVoice(uri) !== null;
}

export interface GuideHandle { stop: () => void; done: Promise<void> }

export function runGuide(steps: Step[], opts: { voiceURI: string | null; volume: number; cueVolume?: number; onStep?: (i: number) => void; onMode?: (spoken: boolean) => void }): GuideHandle {
  let cancelled = false;
  let timer = 0;
  let wakeUp: (() => void) | null = null;
  // The browser fills its voice list a moment after the page opens, so an empty list at this instant
  // does not mean there is no voice. Looking too early used to drop a working voice for chimes.
  let voice: SpeechSynthesisVoice | null = null;
  const wait = (s: number) => new Promise<void>((r) => { wakeUp = r; timer = window.setTimeout(r, s * 1000); });

  const speak = (text: string, tone?: SenseTone) =>
    new Promise<void>((resolve) => {
      if (!voice) {
        // No voice: a sound that means something (one per sense) where the script has one, else a plain chime.
        if (tone) senseTone(tone, opts.volume * 0.5); else chime(opts.volume * 0.6);
        return void wait(tone ? (text.length <= 10 ? 0.8 : 3) : Math.min(10, 2 + text.length / 14)).then(resolve);
      }
      const u = new SpeechSynthesisUtterance(text);
      u.voice = voice;
      u.rate = 0.85;
      u.pitch = 0.95;
      u.volume = opts.volume;
      u.onend = () => resolve();
      u.onerror = () => resolve();
      speechSynthesis.speak(u);
    });

  const done = (async () => {
    await voicesReady();
    if (cancelled) return;
    voice = pickVoice(opts.voiceURI);
    opts.onMode?.(voice !== null);
    for (let i = 0; i < steps.length && !cancelled; i++) {
      opts.onStep?.(i);
      const s = steps[i];
      if ('say' in s) await speak(s.say, s.tone);
      else if ('pause' in s) await wait(s.pause);
      else if ('cue' in s) { lucidityCue(opts.cueVolume ?? opts.volume * 0.5); await wait(1.5); }
      else chime(opts.volume * 0.5);
    }
  })();

  return {
    done,
    stop: () => {
      cancelled = true;
      window.clearTimeout(timer);
      wakeUp?.();
      if ('speechSynthesis' in window) speechSynthesis.cancel();
    },
  };
}

/** Speak one line quietly with an on-device voice. Returns false when there is no local voice (nothing is sent anywhere). */
export function speakQuietly(text: string, voiceURI: string | null, volume: number): boolean {
  const voice = pickVoice(voiceURI);
  if (!voice) return false;
  const u = new SpeechSynthesisUtterance(text);
  u.voice = voice;
  u.rate = 0.8;
  u.pitch = 0.9;
  u.volume = volume;
  speechSynthesis.speak(u);
  return true;
}

/** Play a recording from this device (the user's own voice) at a low volume. */
export function playBlob(blob: Blob, volume: number): void {
  const url = URL.createObjectURL(blob);
  const a = new Audio(url);
  a.volume = Math.max(0, Math.min(1, volume));
  a.onended = a.onerror = () => URL.revokeObjectURL(url);
  void a.play().catch(() => URL.revokeObjectURL(url));
}

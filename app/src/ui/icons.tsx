/**
 * The app's few icons, drawn here so they share one stroke and take their colour
 * from the text around them. Plain shapes, no emoji (which look different on every phone).
 * `mark` is the app's own sign: a ring (the dream) with a point of awareness inside it.
 */
import type { ComponentChildren } from 'preact';

const SHAPES = {
  // Sun on a horizon: the day starting.
  today: <><path d="M3 18.5h18" /><path d="M6.5 18.5a5.5 5.5 0 0 1 11 0" /><path d="M12 7v2.5M5 11l1.6 1.4M19 11l-1.6 1.4" /></>,
  // Notebook: the journal.
  journal: <><rect x="5" y="3.5" width="14" height="17" rx="2" /><path d="M9 8.5h6M9 12.5h6M9 16.5h3" /></>,
  // A closed eye: sleep, and the eye signals of a lucid dream.
  night: <><path d="M3 10.5c2.2 3.8 5.4 5.5 9 5.5s6.8-1.7 9-5.5" /><path d="M12 16v3M6.2 14.2l-1.6 2.2M17.8 14.2l1.6 2.2" /></>,
  // Open book: lessons.
  learn: <><path d="M12 7c-2-1.6-5-2.1-8-1.6v12.6c3-.5 6 0 8 1.6 2-1.6 5-2.1 8-1.6V5.4C17 4.9 14 5.4 12 7z" /><path d="M12 7v12.6" /></>,
  // A line that rises.
  progress: <><path d="M4 4.5v15h16" /><path d="M8 15l3.5-4.2 3 2.4L19 7.5" /></>,
  // Two sliders: settings.
  settings: <><path d="M4 7.5h8M17 7.5h3M4 16.5h3M12 16.5h8" /><circle cx="14.5" cy="7.5" r="2.2" /><circle cx="9.5" cy="16.5" r="2.2" /></>,
  back: <path d="M14.5 5.5 8 12l6.5 6.5" />,
  close: <path d="M6.5 6.5l11 11M17.5 6.5l-11 11" />,
  mic: <><rect x="9" y="3.5" width="6" height="11" rx="3" /><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v2.5" /></>,
  check: <path d="M5 12.5l4.5 4.5L19 7.5" />,
  warn: <><path d="M12 4.2 21 19.5H3z" /><path d="M12 10v4.2M12 17v.01" /></>,
  // The app's mark: the ring and the moment of noticing.
  mark: <><circle cx="12" cy="12" r="8.2" /><circle cx="14.6" cy="9.4" r="2.1" fill="currentColor" stroke="none" /></>,
} satisfies Record<string, ComponentChildren>;

export type IconName = keyof typeof SHAPES;

export function Icon(p: { name: IconName; size?: number; class?: string }) {
  const size = p.size ?? 22;
  return (
    <svg class={`icon ${p.class ?? ''}`} viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor"
      stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
      {SHAPES[p.name]}
    </svg>
  );
}

/** The app's mark in its own colours: a teal ring and a gold point of awareness. */
export function AppMark(p: { size?: number }) {
  const size = p.size ?? 56;
  return (
    <svg viewBox="0 0 512 512" width={size} height={size} role="img" aria-label="Lucid Learning Lab">
      <circle cx="256" cy="256" r="150" fill="none" stroke="var(--accent)" stroke-width="40" />
      <circle cx="312" cy="200" r="42" fill="var(--gold)" />
    </svg>
  );
}

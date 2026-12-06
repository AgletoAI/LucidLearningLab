# Design system

How the app looks, and the rules that keep it consistent. The tokens live at the top of
[`app/src/styles.css`](../app/src/styles.css); the icons in [`app/src/ui/icons.tsx`](../app/src/ui/icons.tsx).

## Direction

Graphite surfaces, warm paper-coloured text, one sea-glass accent, one gold. Headings and
the evening intention are set in the device's serif, so the app reads like a journal rather
than a dashboard. It replaces the earlier indigo-and-violet look and its crescent-moon mark,
both of which are what most sleep apps use.

## Colour

| Token | Value | Used for | Contrast |
|---|---|---|---|
| `--bg` / `--bg2` / `--card` | `#0f1215` / `#161a1f` / `#1b2026` | Page, inputs, cards | |
| `--text` | `#ebe7df` | Body text | 13.3:1 on the card |
| `--muted` | `#a2a9b0` | Secondary text | 6.9:1 on the card |
| `--accent` | `#4cc2b0` | Primary buttons, selected states, focus ring | 7.5:1 on the card |
| `--accent2` | `#7fd8c8` | Links, badge text, current tab | 9.8:1 on the card |
| `--on-accent` | `#07201c` | Text on the accent | 7.8:1 |
| `--gold` | `#f5d76e` | A lucid moment: milestones, lucid bars, the mark's dot | 13:1 on the page |
| `--good` / `--warn` / `--bad` | `#a3d76f` / `#f0b04a` / `#ff8a7d` | Status | 9.8 / 8.6 / 7.2:1 on the card |
| `--control` | `#66717b` | Edges of inputs, buttons and chips | 3.3:1 on the card (WCAG asks 3:1 for a control's edge) |

Ratios are WCAG 2.x contrast computed from the hex values. Status is never shown by colour
alone: there is always a word or an icon with it.

**Night mode is separate and stays red on black** (`--night`, `--night-muted`). Red light
protects dark adaptation, so it is a function, not a style. Nothing in the day palette
reaches that screen.

## Icons

- Drawn in `icons.tsx` on a 24-pixel grid with one 1.75 stroke, and coloured by the text
  around them. Add a new shape there; do not paste an emoji or a symbol character.
- No emoji anywhere in the interface: they look different on every phone and say nothing
  about this app. Plain text is better than a decoration. Buttons carry words only.
- The tabs: sun on a horizon (Today), notebook (Journal), closed eye (Night: sleep, and the
  eye signals of a lucid dream), open book (Learn), rising line (Progress).
- Typographic arrows, ticks and crosses in running text are fine.

## The mark

A ring, and a point inside it: the dream, and the moment of noticing. Teal ring, gold point,
on graphite. `public/icon.svg` is the master; the PWA icons, the Android launcher icons, the
splash screen and the status-bar icon (`ic_stat_lucid.xml`) are all drawn from it.

## Type

System sans for text. Serif (`--serif`: the device's own, with Georgia as fallback) for
screen titles, card titles and the evening intention. No web fonts: the app loads nothing
from any other server.

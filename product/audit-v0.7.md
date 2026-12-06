# Whole-app audit (v0.6.0 → v0.7.0)

A top-to-bottom review of the app as shipped in v0.6.0: rules engine, data layer,
every screen, the guided scripts and lessons, visual design and accessibility,
the Android wrapper, and the build. This file is the record. Each rule change is
also written into [`protocol/core-protocol.md`](../protocol/core-protocol.md) and
[`research/08-safety.md`](../research/08-safety.md); open items are in
[`research/open-questions.md`](../research/open-questions.md).

## How it was done

- Read all source: engine, store and database, notification planner, every
  screen and shared component, scripts, lessons, styles, service worker,
  manifest, Android manifest, receivers, plugins, Gradle and the CI workflow.
- Ran the web build in a phone-sized browser (360 × 640) as a brand-new user and
  as a mid-induction user: onboarding, Today, Journal, Learn, Progress, Settings,
  and a full wake-up night through the alarm and wake period.
- Measured tap targets and colour contrast, checked the dependency audit, and
  compared the guardrails in `CLAUDE.md` with what the code actually did.

## Findings

Severity: **High** = data loss, a broken guardrail or a safety message that was
untrue; **Medium** = wrong behaviour, misleading text, or hard to use; **Low** =
polish. "Checked" says how the fix was verified.

### Safety and guardrails

| # | Sev. | Finding | Fix | Checked |
|---|------|---------|-----|---------|
| S1 | High | The safety check says it "paused wake-ups and reminders", but the daily "Am I dreaming?" prompts, the evening reminder and the morning reminder kept firing during a pause. | A pause now silences every reminder and prompt. | Unit tests; planner output |
| S2 | High | New profiles started on **Committed** enforcement (type a phrase to stop the alarm, hold to skip). `CLAUDE.md`: enforcement is opt-in. | New profiles start on **Gentle**; one shared default profile. | Unit test; browser |
| S3 | Medium | Daytime "Am I dreaming?" prompts went to people who reported a dissociative or psychosis-spectrum history, although deliberate induction predicted more dissociation in one study (Aviram & Soffer-Dudek 2018; research/08). | Prompts and the Today card are held back for those two flags unless the user chose the full protocol; Settings says why. A precaution (product judgement), not a tested rule. | Unit tests; browser |
| S4 | Medium | A morning nap was offered during recurring nightmares or sleep paralysis, or a mood dip, although night wake-ups pause for exactly those signals. | Naps follow the same two signals. | Unit test |
| S5 | Low | An extra wake-up the user added earlier survived a later mood dip. | Dropped when the throttle starts. | Unit test |
| S6 | Low | The monthly check-in's "concern" screen had no line for a crisis. | Added a generic line (local emergency number or crisis line; no numbers from memory), also in the safety lesson. | — |

### Data

| # | Sev. | Finding | Fix | Checked |
|---|------|---------|-----|---------|
| D1 | High | **Restore** erased the journal on the phone *before* checking the file, so a damaged, truncated or older backup could leave the user with nothing. | The file is validated and brought up to the current shape first, then everything is replaced in **one transaction**: it all succeeds or nothing changes. Damaged entries are skipped and counted. | 11 tests on a real (fake) IndexedDB |
| D2 | High | The one-tap backup on Today **left out voice notes** without saying so; "Export (text)" was unclear. | Backups include voice notes whenever there are any; a smaller text-only option is clearly labelled. | Unit test; round-trip |
| D3 | Medium | Leaving the screen while recording left the **microphone open**. Removed or replaced voice notes were never deleted from the device. | The recorder releases the microphone on leaving; removed, replaced and never-saved recordings are deleted. | Browser, with a fake microphone |
| D4 | Low | "Delete everything" left a night or nap session in local storage; old backup files stayed in the Android cache (each a full plaintext copy of the journal). | Both cleared. | Unit test |
| D5 | Low | An emptied time field produced an invalid schedule; a dream could be dated in the future. | Empty values are ignored; the date field stops at today. | — |

### Content

| # | Sev. | Finding | Fix |
|---|------|---------|-----|
| C1 | Medium | A literal `\'` showed in the wake-period list ("Tonight\'s dream seed"). | Fixed. |
| C2 | Medium | At the end of the wake period the app played the **lucidity cue** sound for everyone (even with cues off), which also weakens the cue's link to reality checks. | A plain soft chime. |
| C3 | Medium | After 15:00 with nothing logged, Today said "Good morning — capture first". | Honest title after midday. |
| C4 | Medium | The lessons were easy to miss: nothing on Today pointed to them. | A "2-minute read" card offers the next unread lesson for the phase, one at a time. |
| C5 | Medium | There was no lesson on protecting sleep, although poor sleep is the most common complaint in the forum analysis (research/13). | New lesson, from the sleep-hygiene baseline in research/04. |
| C6 | Low | The last cue-training line ("tonight, when you hear the sound, you will be") read as a promise; the seed line said "this is a dream" where other text says "check". | "You will ask again, and the answer may be yes"; the seed cue now says "stop and ask: am I dreaming?". |
| C7 | Low | "I don't see pictures in my mind" was ignored in three lines of text. | Respected. |
| C8 | Low | Onboarding listed "you must log your dream first" as a Ulysses feature; it applies at every level. | Removed. |

### Usability and design

| # | Sev. | Finding | Fix | Checked |
|---|------|---------|-----|---------|
| U1 | High | Every labelled group of buttons sat inside a `<label>`: **tapping the question text pressed its first button**. In a test run it changed wake-up nights from 3 to 2, removed Sunday from the sleep-in days and set reality-check prompts to 0. | Button groups are plain labelled groups. | Browser |
| U2 | High | On a small phone the wake-period countdown sat 100 px above the top of the screen and could not be scrolled to. | Night screens use auto margins instead of centring that clips. | Browser, 360 × 640 |
| U3 | Medium | White text on the purple buttons was 3.9:1; night-mode red text 3.2:1 and its secondary text 2.0:1. | 5.3:1 for buttons; night text 4.7:1, secondary 4.0:1 (still red only, to protect dark adaptation). | Computed |
| U4 | Medium | Tap targets: chips 31 px, icon buttons 36 px, slider 16 px. Checkboxes next to long text shrank to 13 px (on the safety screen). | Chips 40 px, icon buttons 44 px, fixed-size checkboxes, a taller slider. | Browser |
| U5 | Low | The breathing pacer glowed purple in the red-only night screen and ignored "reduce motion". | Red; no transition when reduced motion is on. | — |
| U6 | Low | Progress: empty chart with no hint, ISO dates, chart with no text values for screen readers. | Hint, local dates, values in the label. | — |
| U7 | Low | Holding a button could start two timers; leaving mid-hold left one running. | One timer, cleaned up. | — |

### Android and build

| # | Sev. | Finding | Fix | Checked |
|---|------|---------|-----|---------|
| A1 | High | The app targets Android 15, which draws apps edge-to-edge; Capacitor's inset handling is off by default and would also swallow keyboard insets. The top bar would sit under the status bar and the nav bar under the gesture bar, on the newest phones. | Dark theme and window background, and the edge-to-edge opt-out that Android 15 honours for apps targeting it, so layout matches earlier Android versions. | **CI emulator on Android 15 (API 35): content sits clear of the status and gesture bars, dark window, alarm test passes. A real device is still open (see open questions)** |
| A2 | Low | The file-sharing provider exposed all external storage in its path list; only the cache is used. | Cache only. | Build |
| A3 | Low | `package-lock.json` still said 0.3.0. | In step. | — |

## Reviewed and left alone

- The `connect-src 'self'` policy, no internet permission, receivers not exported,
  cloud backup off, web debugging off: all as documented.
- The rules engine: never two interrupted nights in a row held in every path
  (a user-added extra night, the planner's forward simulation, naps).
- `npm audit`: no advisories in the shipped (production) dependencies.

## Follow-up (v0.8.0)

Closed after v0.7.0: hold-to-confirm buttons now have a cancellable countdown for switch,
keyboard and screen-reader users; the web version tells you when a new version is ready;
CI actions are pinned by commit (the release step uses the `gh` CLI instead of a
third-party action); the dev-tool advisories are cleared (`npm audit`: 0); the Evening
routine folds away its optional parts and Today shows at most two gentle suggestions
with the rest behind one line. The evidence behind the reality-check hold was re-checked
([`research/08`](../research/08-safety.md)): the rule stays.

## Still open

- Android 15 layout on a real phone (checked on an emulator only), and the later move to
  Capacitor 8: decision and triggers in [`research/11`](../research/11-app-platform.md).
- Translation: plan in [`translation-plan.md`](translation-plan.md); it needs a reviewer
  for the safety wording first.
- The new countdown alternative has not been tried with a real screen reader.
- Today and Evening are shorter, not short: a typical Today is still about two screens tall.
- The release step that uses the `gh` CLI has not run yet, because releases need the
  signing secrets.

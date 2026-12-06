# Translation plan

Status: **not built yet, on purpose.** The app, the guided scripts and the lessons are
English only. This page says why, what a translation needs, and how to start one.

## Why it is not built yet

- **Nobody can check a translation here.** The safety wording (health screen, crisis lines,
  nightmare, paralysis and dissociation advice) must be right in every language. A machine
  translation that no native speaker has reviewed could be wrong in exactly the place that
  matters. The research rules ([`CLAUDE.md`](../CLAUDE.md)) say not to state what cannot be
  verified.
- **A half-translated app is worse than an English one.** A user who picks a language and
  then hits English in the safety screens, or in a spoken script, is worse off than one who
  knows the app is English.
- **The work is large.** A rough count finds about 540 text strings in `screens/`, `ui/`
  and `content/`, plus the plan reasons in `engine/protocol.ts` and the reminder text in
  `platform/notify.ts`. Retrofitting them with nobody to test the result is speculative.

## What a language needs before it is offered

1. **Everything on the safety path, complete:** onboarding, the health screen, the monthly
   check-in and its concern screen, the safety lesson, the pause text, and the crisis wording.
   The crisis wording needs local numbers or a pointer to them. "Your local emergency
   number" is safe everywhere; a named hotline must be checked for the country.
2. **Review by a native speaker**, ideally with sleep or mental-health knowledge, and a back
   translation of the safety strings by a second person.
3. **A voice:** guided scripts use on-device voices only. Check that the language has one on
   common phones. Pause lengths in `content/scripts.ts` were tuned for English and need a
   listen in the new language.
4. **Evidence labels:** translate the words, keep the grade letters (A to D) and the
   🔍 marker as they are.
5. **Terms:** "lucid dream", "reality check", "dreamsign" and the technique names (WBTB,
   MILD, SSILD) have community usage in each language. Use that, not a literal translation.

## Shape of the code (when it starts)

- One catalogue file per language, `src/i18n/<code>.json`, keyed by message id, with
  English as the fallback and the source of truth.
- A small `t(id, values)` function (plurals through `Intl.PluralRules`) and a `<T>`
  component for messages that contain bold text or links.
- Messages on the safety path carry a `safety` tag. A test fails the build if a
  language that is switched on lacks any tagged message, so a language cannot ship with
  English in its safety screens.
- The language is chosen in onboarding and Settings, stored on the device, and sets
  `<html lang>`. Dates and times already follow the device locale.
- Catalogues are bundled and precached with the app, like every other file. Nothing is
  fetched from anywhere else.

## How to start

Pick a first language with a volunteer reviewer. Extract the safety path first, ship nothing
until it is complete, then widen. Record the review (who, when, what was back-translated) in
`research/research-log.md`.

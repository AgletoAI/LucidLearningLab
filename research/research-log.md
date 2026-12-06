# Research Log

Method: web search (full-text fetches from PubMed/PMC/bioRxiv were blocked by
the environment's network policy). Each round = 4–6 targeted searches.

## Pass 0 — initial survey (Dec 2026)
Core induction literature: Tan & Fan 2023 review, Stumbrys 2012, ILDIS 2020,
NALDIS 2017, Erlacher & Stumbrys 2020, galantamine 2018, TLR studies,
Saunders 2016 prevalence, Lally 2010, Soffer-Dudek 2020, Voss 2014 tACS,
dream-recall literature, B6, implementation intentions.

## Research round 1 — behaviour change & engagement
Commitment devices (CARES, stickK), mHealth attrition, streak research,
JITAI/notification fatigue, Self-Determination Theory, temptation bundling and
fresh-start effect. → Wrote [09-behaviour-change.md](09-behaviour-change.md).

## Research round 2 — induction gaps
Schredl 2025 four-week RT vs autosuggestion (null); longer RT studies (Taitz,
Dyck, Levitan); mindfulness RCT (Baird 2019, null); 2025 PTSD workshop RCT;
Dormio/targeted dream incubation; stabilisation (no academic evidence found).

## Research round 3 — measurement & technology
LuCiD scale; consumer wearable REM accuracy vs PSG; open-source watchOS TLR
app (Mallela & Mallett 2024); Carr 2023 journal details; N-of-1 trial
methodology (StudyMe/StudyU); Konkoly 2024 app study.

## Cross-reference round 1 — induction claims
- ✅ Tan & Fan 2023 authorship confirmed (Shenzhen University).
- ✅ 45.8% (MILD + asleep within 5 min) is NALDIS 2017, confirmed by two sources.
- ➕ ILDIS per-night rates (MILD 16.5%, SSILD 16.9%), 10-min threshold, and
  1,618 → 355 attrition found.
- ✅ Erlacher & Stumbrys 2020 condition-level numbers consistent across two papers.

## Cross-reference round 2 — cues & pharmacology
- ✏ Carr 2023 is in *Psychology of Consciousness*, not *Consciousness & Cognition*.
- ➕ Konkoly 2024 Exp. 1: 0.74 → 2.11 lucid dreams/week.
- ⚠ Thesis-level non-replication of the TLR nap protocol found (Bukhari 2020).
- Multi-centre preprint SVLD numbers still single-source.
- Galantamine: no independent placebo-controlled replication found.

## Cross-reference round 3 — individual differences, neuroscience, safety
- ✏ Removed an unverifiable "4 of 34 novices" claim.
- ✅ Baird 2018 connectivity study confirmed.
- ✏ Replaced an unverifiable "2023 null dissociation follow-up" with
  Aviram & Soffer-Dudek 2018: deliberate induction predicted increased
  dissociation/schizotypy over 2 months.
- ➕ Denis & Poerio: sleep paralysis predicted by poor sleep, anxiety, stress.

## Follow-up round 1 — safety & sleep cost
- ➕ Finan et al. 2015: forced awakenings hit positive mood harder than equal
  sleep restriction, from the second consecutive night → "no back-to-back
  WBTB" rule.
- ✅ Aviram & Soffer-Dudek 2018 details; Schredl & Göritz 2025 (7-year panel);
  Bukhari 2020 details.

## Follow-up round 2 — adherence mechanics
- ➕ Silverman & Barasch 2023: broken streaks demotivate; re-engagement
  messaging about the broken streak fails.
- ➕ Digital CBT-I dropout 11–62%; adherence (not completion) drives effect.
- ✅ Meyerowitz-Katz 2020: 43% pooled dropout.
- Accountability partners: supportive but indirect evidence.

## Follow-up round 3 — habit anchoring, progress, ethics, WBTB origins
- ➕ Wood & Neal 2007 context-cue habit model; habit disruption on context change.
- ➕ Goal-gradient / endowed progress (Kivetz 2006).
- ➕ FTC 2022 dark-patterns report → ethical boundary for "hard to dismiss".
- ✅ LaBerge 1994: 60 min wake > 10 min; Levitan 1990: 2 h > 4 h.

## Net changes to conclusions
1. Core recipe unchanged: recall → WBTB + (MILD | SSILD) → fast return to sleep.
2. Reality testing downgraded further (null over 4 weeks too).
3. Cueing downgraded from "strong add-on" to "promising, contested".
4. New hard rule: **no consecutive WBTB nights**.
5. Safety: dissociation monitoring added as a requirement, not a nice-to-have.
6. Adherence is the dominant failure mode (~78% loss in ILDIS) → behaviour
   design is co-equal with induction science.

## App build pass (2026-12)
Searched: platform constraints for a local-only app (Screen Wake Lock support,
iOS PWA audio when locked, Android exact-alarm permissions, on-device speech
synthesis vs cloud speech recognition, MediaRecorder formats) → recorded in
[`11-app-platform.md`](11-app-platform.md).

Changed:
- Platform decision: local-first PWA plus a Capacitor Android wrapper for
  exact alarms. iOS native is out of scope; iPhone users get explicit backup-alarm guidance.
- Implementation detail backed by protocol rules: the alarm is computed from
  the actual lights-out time (same 6 h / 4.5 h cycle rule as `04-sleep-timing`),
  not the planned bedtime.
- Found and fixed during testing: the 7-day alarm projection treated each
  future night independently and could schedule back-to-back wake-ups. Planned
  nights are now fed forward, and a unit test enforces the Finan 2015 rule
  across the projection.
- No new research claims were introduced in the app. Lesson texts carry the
  evidence label of the research note they summarise.

## App improvement pass (2026-12, after v0.1.0)
Searched: SSILD replications; timing of the WBTB awakening; dream-recall
interference after waking; habit lapses and fresh starts; Safari storage
eviction and `navigator.storage.persist()`; Android Doze, exact alarms and
battery optimisation; lucid-dream stabilisation techniques; lucid dreaming
therapy for nightmares.

Changed:
- ➕ SSILD null study (80 young adults, 3 nights; 🔍 authors unidentified) →
  `02`: SSILD stays a co-default but less settled; the per-user SSILD vs MILD
  comparison stays.
- ➕ Erlacher et al. 2022: an earlier WBTB awakening did worse (🔍) → `04`.
  App: when a night must use the 4.5 h wake-up, it says what lights-out time
  would unlock the 6 h one.
- ➕ Interference hypothesis (Cohen & Wolfe 1973; 43% vs 18% contentless 🔍) →
  `03`. App: "No dream today" first runs a short cue probe (people, place,
  feeling), and a logged "nothing" still counts for the chain.
- Applied existing `09` findings (Lally 2010, Dai 2014): after more than 3 days
  without a morning log, Today shows a no-blame "Welcome back" card with the next
  fresh-start date, and wake-ups wait until one morning is logged again.
- ➕ Platform (`11`): Safari storage eviction → persistent storage is requested
  at start-up and its status shown, with a backup reminder once there are 5 dreams
  and then monthly; backups use the share sheet on Android/iPhone. Android Doze →
  wake-ups are also registered with `setAlarmClock()`, and alarm health checks
  (notifications, exact alarms, battery optimisation) appear in Settings and on
  Today before a wake-up night.
- Not adopted: stabilisation techniques (no peer-reviewed test; the "858 reports"
  figure traces to a blog) and a nightmare-therapy branch (LDT rated Level C).
- Settings cue text corrected to match `05`: mixed evidence.
- Android alarm made into a real alarm clock: a one-shot notification sound is
  easy to sleep through, so the wake-up now rings until the app is opened (see
  `11`). Found and fixed: after the first alarm time passed, any data change
  rescheduled notifications and silently dropped the +3/+6 min repeats.

## Recall-gate pass (2026-12)
Searched: arousal-retrieval model; awakenings and recall in high vs low
recallers; REM vs NREM recall rates; interventions for low recallers.
- ➕ van Wyk et al. 2019 (high recallers have more awakenings, mostly from NREM2).
- ➕ Stucky 2025 review (REM 81.9% vs NREM 43% via Nielsen; alarm < name-calling;
  home > lab; 🔍 pooled figures).
- No intervention study found that adds awakenings to raise low recallers'
  recall → backlog.
- Changed: protocol Phase 1 now has an opt-in exit for people stuck below the
  recall target after 3 weeks of steady logging (Grade C).
- Protocol gap closed (no new research): Phase 1 says to practise SSILD once
  while falling asleep (familiarisation). Night mode now offers a guided SSILD
  practice at lights out on nights without a wake-up, marked "recommended once"
  until it has been tried. This also gives the gentle track (no alarms) the
  bedtime technique its plan text promised.
- Protocol gap closed (no new research): the weekly journal review (Phase 1;
  `03` "Review the journal weekly", Grade C/D) is now a guided screen. It tags
  the week's untagged dreams, so dreamsigns, which drive MILD targets and
  reality-check prompts, appear even for people who skip tags at capture.

## Optional nap module (2026-12)
- Implemented the protocol's optional **weekend morning nap** (`04` Naps:
  Grade B lab, C home), opt-in from Settings, with exclusions as in `04`.
- Design choices without direct evidence (90 min cap, noon limit) are stated
  as such in the app and added to the backlog.

## Verification pass: Erlacher et al. 2022 (2026-12)
Searched: Europe PMC REST API for doi:10.3390/clockssleep4020021 (MDPI and the
Bern repository blocked automated access); read the full text (PMC9149976).
- ✅ Per-condition rates: 4/15, 0/20, 3/15; all three used a 4.5 h wake-up and
  ~1 h awake. The earlier note ("0/20 and 3/15 in two conditions") was
  incomplete; `04` now has the full table.
- ✅ Corrected author initials in `references.md` (Furrer V., Ineichen M.,
  Braillard J., Schmid D.) and added pages 230–239.
- ➕ Morning recall fell to 20% in the 0/20 condition; the authors suspect lost
  lucid dreams (Grade C). Supports keeping the final-waking capture on every
  wake-up night.
- ➕ Post-WBTB sleep efficiency >90% vs 66–83% in the 6 h study; lighter sleep
  is a candidate explanation (Grade C/D). No app change: the app should not try
  to make sleep worse.
- ✅ Stucky 2025 full text (PMC12053782): Nielsen's 81.9% vs 43% confirmed as
  quoted; pooled effects (name vs alarm +10.1 points, home vs lab +14.4, single
  vs multiple days +8.9, question wording none) added to `03` as Grade C.
- ➕ Bonamino & Peters 2026 (lucid dream control review): control and
  stabilisation strategies are untested; excitement destabilises dreams. The
  app's "When you become lucid" lesson already says this and labels tips as
  untested. No change. SSILD null study: still unidentified (searched Europe PMC).


## Verification pass: ILDIS and the multi-centre preprint (2026-12)
Searched: Europe PMC for ILDIS (PMC7379166, full text), Konkoly 2024
(PMC11542932; full text blocked), Carr 2023 (not indexed) and the multi-centre
preprint (revised abstract).
- ✅ ILDIS full text: per-group week-2 rates, 5 h alarm after bedtime, technique
  straight after the alarm (~9 min). Added to `02`.
- ➕ ILDIS: getting up, turning the light on, falling asleep mid-technique and
  technique length were unrelated to success. The 5-min sleep-onset effect did
  not replicate; ≤10 min did (18.3% vs 11.1%).
  App: the MILD and "falling back asleep" lessons now give the smaller follow-up
  effect, and the night screen says drifting off part-way is fine.
- ✅ NALDIS 17.4% vs 9.4% confirmed as quoted in ILDIS.
- ➕ Multi-centre preprint (revised): N = 60, SVLD in 51.7% of participants and
  33.3% of naps; cue vs sham 38.3% vs 28.3%, n.s.; cues disrupted sleep in
  23.7% of cued REM periods (🔍 abstract). App: the sound-cue setting now
  mentions the sleep disruption and says to turn it off if it wakes you.
- Applied `09` (supportive accountability): when a buddy is set, the weekly
  review ends with a ready-to-send summary (now including wake-up nights). On
  Android the summary uses the system share sheet; before, the WebView had no
  `navigator.share`, so the Settings button only copied to the clipboard.
- ➕ Peters et al. 2026 (*Sleep Advances*, full text): lab morning naps at
  7:00–11:30 after 2–2.5 weeks of training; vestibular (not muscle) cueing
  raised lucidity; both are lab-only. Added to `04` Naps; the app's noon nap
  limit sits inside lab practice. Nap-length question stays open.

## User-requested feature: reality-check cue training + REM cues (2026-12)
Request: about 8 nose-pinch / "how did I get here?" reality checks tied to a
sound right before bed, then the same sound a couple of times in REM sleep.
- Built as a longer version of the existing cue training (`05`): 8 rounds, each
  cue → nose pinch → "how did I get here?" → one rotating check.
- Evidence check (`02`, `05`): the cue–mindset pairing is supported (B,
  contested add-on); nose-pinch checks alone did not beat MILD in ILDIS; the
  "8" and "how did I get here?" have no trial support (D). Said so in the notes.
- Without REM detection the app estimates REM from cycle length (D) and places
  two cues in each of the last two late cycles on nights without a wake-up.
- Added: morning "did a cue wake you?" check that lowers the volume, a
  "heard the cue in the dream" marker, and gentle/pause/distress/after-wake-up
  exclusions so a cue can't cost sleep the protocol is protecting.
- Backlog: whether home phone cues land in REM often enough to matter.

- Release: v0.4.0 (APK in `downloads/`).

## Cross-field pass: bridging neighbouring sleep science into the app (2026-12)
Request: stop only noting techniques that exist in the literature; apply them, and
look across brain, sleep, dreaming and consciousness research for approaches the
lucid-dream field has not yet used.
- Searched (Europe PMC): targeted dream incubation / Dormio; dream self-efficacy;
  slow-paced breathing and sleep-onset latency; progressive muscle relaxation
  meta-analyses; mental concept reactivation; lucid-dream motor practice.
- Added `12-cross-field-bridges.md`: eight bridges with grades after crossing.
  Read in part: Haar Horowitz 2026, Bellaiche 2024, Youngren 2025 (abstract),
  Wick & Rasch 2026 (abstract), Alaya 2026 (abstract), Çufalı 2026 preprint
  (abstract), Schädlich 2017 (abstract). Not used because unread: the two PMR
  meta-analyses; Castaldo & Holzman 1967 and Lacaux 2021 (secondary only).
- Applied in the app (v0.5.0): dream seed + sleep-onset prompts (own voice
  optional), slow-breathing aid, lucid-goal line in MILD, cue-first daytime checks,
  seed hit-rate and breathing comparisons on Progress.
- Corrected two UI claims that went beyond the sources: the bedtime line (now
  framed as a hypothesis) and the dream-seed card (now "one small study, 25 people,
  no control group").
- Backlog items added to `open-questions.md`.

## Community and anecdotal pass (2026-12)
Request: search far and wide for anecdotes, avid dreamers' claims, forums and
communities; find ideas the mainstream studies have not picked up.
- Read: Mallett et al. 2022 (full text; content analysis of r/LucidDreaming posts),
  Bonamino & Peters 2026 (strategies section), the LD4all Pocket Guide, most of a
  rentry.co "Dream Views Manual", six LD4all threads (dry spells, CAT, 2002-2020).
- Blocked: Reddit (all mirrors and the site), DreamViews, World of Lucid Dreaming
  (403 / refused). Nothing from them is quoted.
- Searched for evidence behind community claims: false awakenings (Buzzi), meditation
  (Gerhardt & Baird 2024; García-Campayo 2022), VR + open monitoring (Signorelli 2026),
  contemplative cueing (Morris 2026), aphantasia (Dawes 2020), gaming (Gackenbach),
  sleep urgency (Ansfield 1996), pre-sleep imagery (Stickgold 2000), typical dreams,
  CAT and DEILD (no controlled tests), SSILD's hobbyist origin.
- Added `13-community-and-anecdotal.md`: themes, verdicts, rejected ideas that
  conflict with sleep protection (CAT, water-before-bed, repeated alarms), and what
  v0.6.0 changes. Added Mallett 2022's community-reported harms to `08`, the 2024-26
  meditation results to `02`, references and backlog.

- Release: v0.6.0 (APK in `downloads/`): wake-up false-awakening check, open-awareness
  minute in cue training, non-visual MILD setting, starter dream themes, lucid first-move
  ideas, quiet-stretch card, calmer sleep wording, lesson updates. 89 unit tests; browser
  check of the starter themes, quiet-stretch card and settings.

## Whole-app audit (2026-12)
Request: a full review of the app from top to bottom: content, user experience, design.
- No new literature. Checked every rule, string and screen against `CLAUDE.md`, the
  research notes and what the code did; ran the app in a phone-sized browser.
- Found and fixed: a pause that did not silence reminders, enforcement that started on
  "Committed", a restore that could erase the journal, backups without voice notes, an
  open microphone, button groups that changed when their label was tapped, an
  unreachable countdown on small phones, low-contrast text, small tap targets, and an
  Android 15 layout risk. Full list: `product/audit-v0.7.md`.
- Rule changes (all product judgements, recorded in `08`): no reminders during a pause;
  no daytime "Am I dreaming?" prompts for dissociation or psychosis flags; naps follow
  the night-time safety signals; enforcement starts at Gentle.
- Content: new "Protect your sleep first" lesson (from the sleep-hygiene baseline in
  `04`), a "2-minute read" card on Today, honest evening title, calmer cue wording.
- Release: v0.7.0. CI's emulator now runs Android 15 (API 35): the screenshot shows the
  content clear of the status and gesture bars, and the alarm test passes. Still to check
  on a real phone.

## Reality-check hold: evidence check (2026-12)
Request: the "Still open" list after v0.7.0 included "the hold on daytime prompts rests on
one study".
- Searched: lucid dreaming induction and dissociation/derealization; reality testing and
  psychosis/schizotypy; Soffer-Dudek's prospective study; trials with adverse-event data.
  Read through a page-reading helper: a news summary of Stumbrys's survey, and Vallat &
  Ruby 2019 (PMC, about 70% of the text).
- Found: no study tests reality checks as a practice. Indirect, observational evidence only:
  Aviram & Soffer-Dudek 2018 (more dissociation with deliberate induction), a cross-sectional
  survey (n=489, higher derealization facet but no difference in total dissociation or
  sleep-quality score, and better well-being), an opinion paper calling the downsides
  "understudied". Details and grades in `08`.
- Changed: no rule. The hold stays as a documented precaution with a stated reason (small
  benefit, unmeasured harm in a flagged group) and a stated way to change it. Added four
  references (two 🔍 cited second-hand) and four verification-backlog items.
- Noted: a PMC page did load this time, so the older "PMC is blocked" note in the
  backlog is out of date.

## Follow-ups to the audit, release v0.8.0 (2026-12)
Request: work through the "still open" list from v0.7.0.
- Done: hold-to-confirm alternative (cancellable countdown, short-press hint); web "new
  version" note; CI actions pinned by commit and the release step moved to the `gh` CLI; CI
  no longer fails main when the signing secrets are missing (warning instead); dev-tool
  advisories cleared (`vitest` 5, `tar` override; `npm audit` 0); Evening routine folds away
  optional parts; Today shows at most two gentle suggestions.
- Evidence: reality-check hold re-checked (entry above): rule stays. Capacitor 8/9 upgrade
  guides read: stay on 7 for now, with triggers (`11`).
- Documented, not built: translation (`product/translation-plan.md`).
- Found: the GitHub Pages site still shows the README, so its Source is "Deploy from a branch".
  It needs "GitHub Actions" (a repository setting only the owner can change).
- Tests: 119 unit tests; browser checks of the update note, the countdown path (keyboard,
  cancel, completion, real hold) and the suggestion cap.

## New look, release v0.9.0 (2026-12)
Request: drop the purple theme and the overused icons.
- Replaced the indigo/violet palette with graphite, warm paper text, a sea-glass accent and
  a gold for lucid moments; serif titles; all contrast ratios recomputed (`product/design-system.md`).
- Replaced every emoji icon with a small drawn icon set or plain text; new mark (a ring with a
  point inside it) for the app icon, splash, status-bar icon and PWA icons. Night mode stays red.
- No research change: appearance only. Behaviour and rules are untouched; the earlier browser
  checks (hold buttons, suggestions, recorder, Night mode) were re-run against the new build.


## Guided practice sound, release v0.9.1 (2026-12)
Request (user report): with eyes closed the text can't be read; is the voice implemented, and
do the chimes leave time to act?
- Found: the voice guide is implemented (on-device Web Speech voices only), but the guide read
  the voice list once at start, before the browser had filled it. A device with a working voice
  could silently drop to chimes. In chime-only mode every line made the same chime, so quick
  SSILD rounds sounded like identical chimes a few seconds apart and said nothing about which sense.
- Fixed: the guide waits for the voice list; the intro says whether a voice exists and, if not,
  lets you hear the three sense tones before you lie down; the guide screen repeats the key.
  Text-only pacing for MILD lengthened (about 14 characters per second, 2 to 10 s).
- Timing left as designed: the quick SSILD rounds are about 3 s per sense (the technique's
  fast-rounds step), the slow rounds 25 to 30 s. No new timing claim; the 3 s figure is the
  protocol's, not newly sourced.
- Not verified: how real Android voices behave (only a simulated voice list was tested).
  Added to the backlog.

## Shipping a guide voice (2026-12, no release)
Request: is there an open-source voice or local TTS we could provide, instead of expecting device voices?
- Searched: Piper, Kokoro, eSpeak NG, Capacitor TTS plugins and the Android WebView speech problem.
- Found: a likely root cause for the APK is that the Android WebView may expose no speech voices; open-source engines are either GPL (Piper now, eSpeak) or heavy (Kokoro, 86 MB or more); the light route is shipping pre-rendered clips of the fixed lines.
- Changed: notes only (`11`, references, backlog). Nothing generated. A model run was blocked by the session's safety check and was not retried.

## Unexplored-combinations search (2026-12, no release)
Request: embody the approach of github.com/alejandrohdez00/alien-space-of-science.
- Read the repo (README, advanced notes, layout). Adapted the idea (atoms, coherence, availability, pick high-coherence/low-availability, then write proposals) to our own research as a small script and a note (`14`).
- Result: 324 candidate triples; 12 selected; one combination first at both beta settings: dreamsign-anchored daytime checks (not built; proposed as an opt-in experiment, Grade D). Three other top results were things already built from the cross-field pass.
- Limits stated in `14`: hand-written atoms, rule-based coherence, availability measured in our own files only.
- No app change.

# Open Questions & Research Agenda

## Unknowns that matter for the product

1. **Long-term schedules.** All strong evidence is from 1-week to 4-week
   protocols or single lab nights. Nobody has tested what a sustainable
   3–6-month schedule looks like (WBTB frequency, rotation of techniques,
   plateau effects). → Our users' data will be among the first.
2. **Does the cue add anything beyond training?** TLR results conflict
   (Carr 2023 positive; Bukhari 2020 non-replication; multi-centre preprint:
   no add-on benefit over SSILD; Konkoly 2024 positive vs dummy cues).
3. **Optimal WBTB wake duration at home.** Lab favours ~60 min; field favours
   short wakes + fast sleep onset. Probably person-specific.
4. **Reality testing:** useless alone in short trials; is it useful as a
   *component*, or with months of practice? Unknown.
5. **Safety of deliberate, frequent induction** for dissociation/schizotypy
   (Aviram & Soffer-Dudek 2018 signal, n=78). Needs monitoring rather than
   assumption.
6. **Novices.** How long does a true novice take to a first lucid dream under
   an optimised protocol? Likely weeks, high variance.
7. **Wearable REM detection** at home: good enough for cueing without waking
   people?

## Verification backlog

Full texts could not be fetched in the earlier passes (PubMed, PMC and bioRxiv were
blocked). In the v0.8.0 pass a PMC page did load through the page-reading helper, so
many of the 🔍 items below can now be checked against the full paper. Before any
number is shown to users, check it against the paper:

- [ ] Stumbrys (*Psychology of Consciousness*, doi 10.1037/cns0000288): publication year,
      volume and the derealization/sleep-disturbance figures (only a news summary was read).
- [ ] Mota et al. 2016, "Psychosis and the control of lucid dreaming" (*Front Psychol* 7:294):
      what was found in the psychosis sample (cited second-hand by Vallat & Ruby 2019).
- [ ] Schadow et al. 2018 (N = 1824, lucid-dream frequency and poor sleep quality): citation and effect size.
- [ ] Vallat & Ruby 2019: the last 30% of the text and the reference list (read to ref 30 only).

- [x] NALDIS 2017: 17.4% vs 9.4% nights (confirmed as quoted in the ILDIS full text; NALDIS WBTB timing still unread).
- [x] ILDIS 2020: exact per-group rates; exact WBTB and technique instructions (full text, see `02`).
- [ ] Carr 2023: uncued control rate; whether the 50% is signal-verified.
- [ ] Multi-centre preprint: final N = 60 and overall rates confirmed from the
      revised abstract (see `05`); still unread: per-site SVLD rates, nap timing,
      sleep restriction; publication status.
- [ ] Konkoly 2024: exact Exp. 2 statistics (PMC11542932; full text blocked
      from the research environment in Dec 2026).
- [ ] Dream Lucidity Questionnaire (DLQ) — existence/citation.
- [ ] Tan & Fan 2023 — technique-level detail.
- [ ] Bukhari 2020 thesis — methods and whether a published version exists.

- [ ] SSILD null study (80 young adults, 3 nights): identify authors and
      journal, and whether WBTB was used.
- [x] Erlacher et al. 2022: wake times and per-condition rates (full text, see `04`).
- [ ] "Information line vs lying quietly" recall comparison: find the source.
- [ ] Morning nap module: best nap length and latest start time for lucidity
      without hurting night sleep. The app uses a 90 min cap and a noon limit
      as conservative guesses. Also check LaBerge et al. 1994's wake duration
      and rates.
- [ ] Estimated-REM cueing without a wearable: how often do cues land in REM,
      and does a count of 8 training rounds beat fewer? (App logs the
      "heard the cue" marker and "cue woke me" answers, which could inform this
      locally.)
- [ ] Does adding a late-night awakening at home raise recall in low recallers?
      (No intervention study found; the app's 3-week offer is an inference.)
      Stucky 2025's pooled figures: checked against the full text (see `03`).

App platform (check on real devices; see `11-app-platform.md`):

- [ ] Does the `setAlarmClock()` companion make the notification alarm fire on
      time in deep Doze, including the 3- and 6-minute repeats? Test with
      `adb shell dumpsys deviceidle force-idle`, and on at least one Samsung and
      one Xiaomi/OnePlus phone with default battery settings.
- [ ] Would a full-screen alarm (shown over the lock screen, like clock apps)
      wake people more reliably than a ringing heads-up notification? Not used
      for now: it needs lock-screen handling in MainActivity and, on Android 14+,
      a permission that may not be granted by default (unverified).
- [ ] Does the alarm sound in Do Not Disturb when the user's DND allows alarms
      (the channel uses the alarm audio stream)?

- [ ] Does Android System WebView expose `navigator.wakeLock`? The Android app
      uses the native keep-screen-on flag either way.
- [ ] Do Capacitor local notifications fire on time under aggressive OEM
      battery savers (Samsung, Xiaomi), and does the alarm channel sound play
      in Do Not Disturb?
- [ ] Does the Android app (no INTERNET permission) work on all WebView
      versions? Verified only on an API 34 emulator in CI.

### Cross-field features (`12`), to be answered by users' own data and trials

- [ ] Do spoken seed prompts at 3/6/10/15 min after a wake-up delay falling asleep?
      (The app logs minutes to fall asleep; compare nights with and without prompts.)
- [ ] Do unattended sleep-onset prompts raise lucid-dream frequency, or only
      content incorporation? Lab incubation used serial awakenings (Haar Horowitz
      2026); the home version does not.
- [ ] Own voice vs on-device voice: Castaldo & Holzman 1967 is cited only via
      Bellaiche 2024 and was not read; no direct comparison for lucidity.
- [ ] Does the slow-breathing aid shorten return to sleep? Observational in the app
      (self-selected bad nights); a proper test would randomise nights.
- [ ] Verify the "about six breaths a minute" pacing against a sleep-onset source;
      it is a design choice today.
- [ ] Read the PMR meta-analyses (Li 2026; Donato 2026) before any relaxation module.
- [ ] Read Wick & Rasch 2026 in full: which lab studies support the hypothesis, and
      do they say anything about intention wording at bedtime?
- [ ] Verify the spacing effect for prospective-memory / cue-pairing tasks before
      suggesting a dose for daytime cue-paired checks.
- [ ] Read the full texts of Youngren 2025, Haar Horowitz 2026 and Bellaiche 2024
      (only abstracts and excerpts so far); confirm the control conditions.
- [ ] Imagery-rehearsal (nightmare) module as a safety-reviewed branch.
- [ ] A "spot the impossible" bizarreness-detection practice: any test of whether it
      transfers to dreams? None found.

### Community knowledge (`13`)

- [ ] Read r/LucidDreaming and DreamViews (blocked in this environment): the
      induction-method posts that Mallett 2022 left unanalysed are the biggest
      untapped source of untested, cheap ideas.
- [ ] Do a check on every awakening (false-awakening check) raise lucid dreams?
      Surveys only (Buzzi); no controlled test. The app now prompts it; compare
      lucid nights by use.
- [ ] Does a 45 s open-awareness opener add anything to bedtime cue training?
      Evidence is a cross-sectional survey and a 38-person VR trial.
- [ ] Do aphantasic people succeed with MILD or only with SSILD? No study found.
- [ ] Do quiet-stretch ("dry spell") rest weeks restore lucid frequency? Only
      forum anecdotes, and the app does not yet record which option was picked.
- [ ] CAT (Cycle Adjustment Technique): the "8 of 10 students" trial has no
      source; a safe version (sleep-neutral) has not been tried.
- [ ] DEILD and FILD: no controlled tests found; candidates for N-of-1 experiments.
- [ ] Verify Buzzi 2011/2019 figures, the Dawes 2020 aphantasia results and the
      typical-dreams prevalences against the papers (secondary summaries so far).

## Audit follow-ups (v0.7.0, see `product/audit-v0.7.md`)

- [ ] **Android 15 layout on a real device.** The edge-to-edge opt-out is the
      documented way to keep earlier behaviour while targeting SDK 35, but it was only
      checked on an emulator in CI. It stops working when the app targets SDK 36. The
      move to Capacitor 8 is planned, with triggers, in `11-app-platform.md`: staying on
      Capacitor 7 for now, because it is still maintained and the move costs Android 6
      support and real-device checks we do not have.
- [ ] **Translation.** The app, scripts and lessons are English only and only English
      on-device voices are offered. Plan, rules and the reasons it is not built yet:
      `product/translation-plan.md`. It starts when a translator is ready to review
      the safety wording.
- [x] **Hold-to-confirm buttons** (skip a night, leave Night mode, delete) were hard
      for switch and screen-reader users. Done in v0.8.0: "Can't hold?" starts a
      cancellable countdown. Still worth testing with a real screen reader.
- [ ] The reality-check hold for dissociation and psychosis flags is a precaution.
      A second search (v0.8.0) found no study of reality checks themselves, only
      observational links (Aviram & Soffer-Dudek 2018; a cross-sectional survey by
      Stumbrys; see `08`). Revisit if direct evidence appears either way.
- [x] CI actions pinned by commit, the web build has a "new version" notice, and the
      dev-tool advisories are cleared (v0.8.0). The release step now uses the `gh`
      CLI instead of a third-party action; it has not run yet, because releases need
      the signing secrets.

## Not yet researched (next rounds)

- Lucid dream **stabilisation and control** techniques (spinning, hand-rubbing,
  "increase clarity" commands) — only practitioner sources found so far.
  Dec 2026 pass: still no peer-reviewed test. Bonamino & Peters (2026, *J Sleep
  Res*) review confirms: "the effectiveness of DC strategies has not been
  rigorously tested"; they name excitement as a cause of premature awakening. A widely repeated "858
  reports, 88% hand rubbing" figure traces only to a commercial blog, so it is
  **not used**.
- False awakenings and how to use them.
- Chronotype, shift work and custom scheduling.
- Children/adolescents.
- Nightmare-focused lucid-dreaming therapy as a product branch. Dec 2026 pass:
  lucid dreaming therapy rated **Level C** in a PTSD nightmare-treatment
  guideline summary. Imagery rehearsal therapy has stronger evidence. Not a
  product branch for now.
- Competitive landscape: existing lucid-dream apps and what they get wrong.
- Data privacy for dream content (highly sensitive personal data).
- [ ] Guided practice on a real phone: does the on-device voice speak at the right pace, and are the three tones distinguishable with eyes closed? (v0.9.1 tested with a simulated voice list only.)
- [ ] Android WebView `speechSynthesis` returning no voices (forum report, second-hand): confirm on a real phone with Settings → Test voice. Decides whether native TTS or bundled clips is the fix. (research/11)
- [ ] Bundled guide voice: pick a generator voice whose licence allows redistribution of its output, listen to it, and check the size of ~60 compressed clips. (research/11)
- [ ] Dreamsign-anchored checks (research/14): does naming the user's own dreamsign in the daytime check change anything? Needs an opt-in two-arm personal experiment before any claim.
- [ ] Replace the co-mention proxy in `tools/alien_combinations.py` with availability counted from a few hundred real abstracts; have a lucid-dream researcher review the coherence rules. (research/14)

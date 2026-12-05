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

Full texts could not be fetched from the research environment (PubMed, PMC,
bioRxiv blocked by network policy). Before any number is shown to users,
check against the paper:

- [ ] NALDIS 2017: 17.4% vs 9.4% nights; WBTB timing used (≈5 h?).
- [ ] ILDIS 2020: exact per-group rates; exact WBTB and technique instructions.
- [ ] Carr 2023: uncued control rate; whether the 50% is signal-verified.
- [ ] Multi-centre wearable preprint: final N, per-site SVLD rates, nap timing,
      sleep restriction; publication status.
- [ ] Konkoly 2024: exact Exp. 2 statistics.
- [ ] Dream Lucidity Questionnaire (DLQ) — existence/citation.
- [ ] Tan & Fan 2023 — technique-level detail.
- [ ] Bukhari 2020 thesis — methods and whether a published version exists.

App platform (check on real devices; see `11-app-platform.md`):

- [ ] Does Android System WebView expose `navigator.wakeLock`? The Android app
      uses the native keep-screen-on flag either way.
- [ ] Do Capacitor local notifications fire on time under aggressive OEM
      battery savers (Samsung, Xiaomi), and does the alarm channel sound play
      in Do Not Disturb?
- [ ] Does the Android app (no INTERNET permission) work on all WebView
      versions? Verified only on an API 34 emulator in CI.

## Not yet researched (next rounds)

- Lucid dream **stabilisation and control** techniques (spinning, hand-rubbing,
  "increase clarity" commands) — only practitioner sources found so far.
- False awakenings and how to use them.
- Chronotype, shift work and custom scheduling.
- Children/adolescents.
- Nightmare-focused lucid-dreaming therapy as a product branch.
- Competitive landscape: existing lucid-dream apps and what they get wrong.
- Data privacy for dream content (highly sensitive personal data).

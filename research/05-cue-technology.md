# 05 — Cues, Wearables and Brain Stimulation

## Targeted Lucidity Reactivation (TLR) — **Grade A (lab), B (home)**

Idea: while awake, pair a sensory cue (a sound and/or light pattern) with a
lucid mindset ("When you hear this, notice whether you're dreaming").
Replay the cue during REM sleep. The cue enters the dream softly and
reactivates the trained mindset.

- **Carr, Konkoly, Mallett, Edwards, Appel & Blagrove (2023, *Psychology of
  Consciousness* 10(4):413–430), lab, REM-timed audio+visual cues in morning
  naps:** ~50% of cued participants had a lucid dream, many with little prior
  experience; one secondary source gives ~17% for uncued controls and describes
  the 50% as signal-verified. **Grade A/B, 🔍 control rate unverified.**
  - ⚠ **Non-replication:** a Radboud master's thesis (Bukhari, 2020, N=29)
    tried to replicate this nap protocol and observed **no** verified lucid
    dreams. Unpublished, small, but a real warning that lab results are
    fragile.
- **Konkoly, Whitmore, Mallett, Mazurek & Paller (2024, *Consciousness &
  Cognition*), at home with a phone app:** pre-sleep training plus cue playback
  (not REM-timed).
  - Exp. 1 (N=19, Android users with good dream recall): lucid dreams rose from
    0.74/week before to **2.11/week** during the app week.
  - Exp. 2 (N≈120, alternating-night controls): ~17% reported lucid dreams on
    trained-cue nights vs ~5% on dummy-cue / no-cue nights.
  - Limitations: cues sometimes woke users; no REM detection.
  **Grade B** (two independent reports of the same numbers).
- **Multi-centre study (Jafarzadeh Esfahani, Salvesen, Picard-Deland
  … Dresler; bioRxiv 2024, revised; latest title "Inducing lucid dreaming with
  multisensory stimulation: a preregistered multi-center study"):** 60
  participants (Netherlands, Italy, Canada), two **morning naps** each in the
  sleep lab. Pre-sleep SSILD training was paired with visual, auditory and
  tactile cues, which were replayed in REM; stimulation and sham were
  counterbalanced. Results:
  - 31/60 participants (51.7%) had a signal-verified lucid dream (SVLD) across
    the two naps, including people who rarely have lucid dreams.
  - SVLDs in 40 of 120 naps (33.3%): 38.3% with stimulation vs 28.3% with sham,
    **no significant difference**. SVLDs were longer, with more eye signals,
    when cued.
  - Cues were perceived in 71.1% of cued REM periods and **disrupted sleep in
    23.7%** of them.

  Authors' conclusion: "our results do not show clear benefits of REM cueing
  over SSILD training alone." An earlier version reported a consumer EEG
  headband for REM detection and per-site rates (65% NL, 45% IT), which are not
  in the current abstract. **Grade A/B, preprint; figures 🔍 from the
  abstract.**

### Interpretation

- Cue-based methods work in combination with training in several studies, but
  the size of the *cue's own* contribution is unclear (null add-on in the
  multi-centre study, where cues also disrupted sleep in about a quarter of cued
  REM periods; positive vs dummy cues in Konkoly 2024; a failed
  replication in Bukhari 2020). The training (prospective-memory /
  SSILD rehearsal) may be doing much of the work.
- Mechanism debate: reactivating a lucid mindset vs simply raising arousal in
  REM (micro-awakening into a more metacognitive state) — possibly both.
- Practical risk: cues that are too loud/bright wake the sleeper; too soft and
  they are not perceived. **Intensity calibration** per user is necessary.

### Product implications

- **Phase A (phone only):** TLR-lite. Pre-sleep cue training session; cue
  playback via phone speaker / earbuds after the WBTB return-to-sleep window
  (REM likely in the following 60–120 min), with gentle ramped volume and
  user-calibrated intensity. Evaluate with in-app A/B nights (cue vs no cue).
- **Phase B (wearables):** Integrate with watches (heart rate / movement-based
  REM estimation; low accuracy) and, ideally, consumer EEG headbands that can
  detect REM and LRLR eye signals for real-time cueing and objective
  verification.
  - **Open-source reference implementation:** Mallela & Mallett (2024, IJoDR
    17(2):143–147) published an open-source iOS/watchOS app performing the full
    TLR procedure — pre-sleep training, real-time REM estimation from Apple
    Watch motion + heart rate, REM cueing. It is a technical framework without
    efficacy data. Check licence and reuse potential.
  - **Dreamento** — open-source Python toolbox for dream engineering with the
    ZMax EEG headband, used in the multi-centre study.
  - **Wearable REM accuracy is the bottleneck.** 2024 validations against PSG
    show consumer devices are good at sleep/wake and total sleep time, but
    REM staging varies widely by device (e.g., Oura Gen3 near PSG in one
    study; WHOOP ~21 min REM disagreement; accelerometer-only devices ~65%
    staging accuracy). A wrong REM guess = a cue that wakes the user from
    deep sleep. Prefer "probable REM windows" + gentle cues over hard triggers.

## Targeted Dream Incubation (Dormio, MIT) — **Grade B/C**

Audio prompts delivered at sleep onset (hypnagogia / N1) steer dream content;
a 2023 Scientific Reports study (Haar Horowitz, Stickgold, Maes et al.) found
incubated naps produced more creative output. A non-contact, web-audio-only
version was also reported effective at steering content. Relevance: a
template for **timed audio guidance at sleep onset after WBTB** (e.g., guided
SSILD that fades into lucidity prompts) without hardware.

## Light/sound masks (NovaDreamer-style) — **Grade C**

Older devices that flash lights on detecting rapid eye movements. Small
studies, mixed results, often wake users. Superseded by TLR-style paired
training.

## Transcranial stimulation (tACS) — **Grade C (contested)**

- Voss et al. (2014): 40 Hz (and 25 Hz) frontotemporal tACS during REM increased
  lucidity ratings. 
- A later replication attempt (Montreal; 40 Hz in morning naps) did not support
  the effect.
- **Out of scope** for a consumer app: unreplicated, requires stimulation
  hardware, safety/regulatory issues.

## Vestibular / other stimuli — **Grade C/D**

Various small studies (vestibular stimulation, tactile vibration, scent). Not a
priority.

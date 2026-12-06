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

### What the app's cue training does, and the evidence behind each part

The bedtime routine is **8 rounds**. Each starts with the cue sound, then a nose
pinch ("try to breathe in"), "how did I get here?", and one rotating check
(hands, text, sounds, what you did earlier).

| Part | Basis | Grade |
|------|-------|-------|
| Pair a distinctive sound with a lucidity mindset before sleep, then replay it in sleep | Carr 2023, Konkoly 2024 (training audio links the sound to carefully analysing one's experience); multi-centre preprint | B (contested add-on, see above) |
| Cue starts each check, so the sound itself becomes the trigger | Same pairing logic; the number of rounds (8) is a **design choice, not a tested dose** | D for the count |
| Nose-pinch breathing test | ILDIS "RT Breath" group: 1.0% → 10.8% lucid nights, no better than MILD without checks (`02`). Works as a test because breathing through a pinched nose is often possible in dreams | B (as a check), weak as an inducer |
| "How did I get here?" | Practitioner method (checking the continuity of the story); no controlled test found | D |
| Rotating prompts | Rote, identical checks do nothing (`02`); varied, genuine questions are the recommended form | C |

Honest summary: the cue-and-mindset pairing is the best-supported piece, the
checks themselves are a weak lever on their own, and the dose is a guess. The
app logs a "heard the cue in a dream" marker so users can see whether it works
for them.

### Cue timing without a wake-up (app design)

After a wake-up the app plays cues from 20 to 80 minutes after going back to
bed, every 7 minutes (as before). On other nights it has no REM detector, so it
estimates: REM comes in roughly 90-minute cycles that lengthen toward morning,
so it plays **two cues a minute apart in each of the last two cycles** that end
at least 4.5 h after sleep onset, placing them about 15 minutes before each
cycle's end and keeping clear of the wake time. Cycle length varies between
people and nights, so some cues will miss. Grade D (estimate). The aim is to
reactivate during REM without a wearable; Phase B wearables would replace it.
Cues are not played on the gentle track, during a pause or distress flag, or
on the night after a wake-up (sleep protection, `08`).

**Intensity calibration:** each morning after a cue night the app asks whether
a cue woke the user; "yes" cuts the volume by 30% (floor 5%). The multi-centre
preprint found cues disturbed sleep in about 24% of cued REM periods.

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
**Applied in the app as the dream seed and sleep-onset prompts (v0.5.0); see
[12](12-cross-field-bridges.md) for what was read, the grades and the caveats.**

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

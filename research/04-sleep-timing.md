# 04 — Sleep Timing and Sleep Cost

## Why timing dominates

- Sleep runs in ~90-minute cycles. Early cycles are dominated by deep (N3)
  sleep; **REM periods lengthen across the night**, and the final cycles before
  natural waking are the most REM-dense.
- Nearly every successful induction protocol — WBTB, the lab nap studies, TLR —
  targets this **early-morning REM window**. Lucid dreams after an
  early-morning awakening are far more likely than earlier in the night
  (Erlacher & Stumbrys 2020, citing LaBerge's work). **Grade A.**

## WBTB parameters

| Parameter | Evidence-informed default | Range to tune | Grade |
|-----------|---------------------------|---------------|-------|
| Alarm time | ~4.5–6 h after sleep onset, i.e. ~1.5–3 h before normal wake | Aligned to end of a 90-min cycle (4.5 h or 6 h) to avoid waking from deep sleep | B |
| Wake duration | 20–30 min to start | 10–60 min; lab data favour ~60 min over 30, field data show short wakes also work | A/B |
| Wake activity | Journal last dream → read about lucid dreaming / review dreamsigns → technique in bed | — | B/C |
| Return to sleep | **ASAP** — technique done *in bed*, lights off | — | B |
| Light | Dim / red light during wake; avoid bright screens | — | C (circadian reasoning) |

### Earlier interruption seems to cost lucidity
Erlacher, Furrer, Ineichen, Braillard & Schmid (2022, *Clocks & Sleep* 4(2), 21;
full text read via Europe PMC, PMC9149976) ran three single-night sleep-lab
experiments, all with the WBTB awakening after **4.5 h** of sleep instead of the
6 h used in Erlacher & Stumbrys (2020), and a ~1 h wake intervention:

| Exp | Wake technique | Morning (2nd-half) awakenings | Lucid |
|-----|----------------|-------------------------------|-------|
| 1 | MILD | REM-based | 4/15 (26%) |
| 2 | MILD | Simplified (after every 5-min REM period) | 0/20 (0%) |
| 3 | Reality testing | REM-based | 3/15 (20%) |

Overall 7/50 (14%) reported a lucid dream, 5 of them LRLR-verified, versus
53–54% reported (27% PSG-verified) with 60 min awake in the 6 h study
([02](02-induction-techniques.md)). **Grade B** (small,
between-study comparison, not randomised against the 6 h condition).

What the paper adds beyond the headline:
- **Recall gates what gets counted.** In Exp 2, morning dream recall fell to
  20% of participants (87% and 73% in Exps 1 and 3). The authors suggest lucid
  dreams may have happened but been forgotten. **Grade C (authors' speculation).**
- **Lighter sleep after the wake-up may help.** Sleep efficiency after the
  4.5 h WBTB was >90%, against 66–83% in the 6 h study, and the authors raise
  lighter post-WBTB sleep as one candidate explanation. **Grade C/D.**
- Everyone fell back asleep after the ~1 h wake (latency 12.0 ± 7.4 min).

→ The engine already tries the **6 h** option first and falls back to 4.5 h only
when the night is too short. When a night has to use the 4.5 h option, the app
tells the user how much earlier a bedtime would unlock the 6 h wake-up. The
recall finding backs the existing rule that the final-waking capture is part of
every wake-up night, not optional.

### The central trade-off

Longer/more alerting wake periods raise metacognition but delay sleep onset;
**falling asleep within ~5–10 minutes of finishing the technique** is the
strongest predictor of success in field studies. The protocol therefore
treats "time to fall back asleep" as a key measured variable and adapts the
wake duration per person (longer if they fall asleep instantly but don't get
lucid; shorter if they lie awake).

## Sleep cost — do not over-optimise

Interrupting sleep every night is the **obvious hyper-optimisation and the wrong
one**:

- Chronic sleep fragmentation/restriction harms mood, cognition and health, and
  makes users quit. Specifically, **forced night awakenings depress positive
  mood more than the same amount of plain sleep restriction**, and the effect
  appears after the **second consecutive night** (Finan et al., 2015, *Sleep*).
  A lucid-dream app that makes people feel flat and joyless will be abandoned.
- ILDIS reported no sleep-quality harm *over one week*. Long-term nightly WBTB is
  unstudied.
- Some practitioners report that occasional mild sleep restriction produces
  REM rebound and more vivid dreams; this is not something the app should
  prescribe.

Proposed rules (to be refined with data):
- Default **2–3 WBTB nights per week, never on consecutive nights**, scheduled
  on mornings where the user can sleep in (weekends, days off).
- Never schedule WBTB when the user reports < 6 h planned sleep, illness, an
  early important commitment, or poor sleep 2+ nights running.
- Track daily sleepiness (1–5) and sleep quality; auto-throttle WBTB frequency if
  they decline.

## Naps

Lab protocols commonly use early-morning naps after sleep restriction, and
lucid dreams in daytime naps are relatively common for some people. A
**weekend morning nap** (after early waking) is a legitimate alternative slot for
users who can't tolerate night wakes. **Grade B (lab), C (home).**

The lab support includes a laboratory morning nap with pre-sleep training and
REM cueing (Carr et al. 2023); the "about an hour awake before a morning nap"
detail comes from a Lucidity Institute newsletter report (LaBerge, Phillips &
Levitan 1994, 🔍, not peer reviewed).

Two recent lab studies give the nap's shape:
- **Multi-centre preprint (2024–25, N = 60):** SSILD training before two lab
  morning naps gave signal-verified lucid dreams in a third of naps, with or
  without cues (`05`).
- **Peters et al. (2026, *Sleep Advances*; full text read, PMC13464720):**
  test naps started at 7:00; the adaptation nap ran from 8:00 to 11:30. They
  followed 2–2.5 weeks of dream journaling, reality checks and cue-association
  training. 28 enrolled, 24 analysed. Lucidity was high in both stimulation
  and sham naps, which the authors partly credit to the training. Vestibular
  stimulation raised rated lucidity; muscle stimulation did not. Neither is
  possible with a phone. **Grade B** for the nap paradigm; the nap times are lab
  logistics, not tested optima.
→ App: opt-in **morning nap session** on sleep-in days. Stay up ~60 min, then
technique and nap; alarm at 90 min. Offered only before noon, after the
recall phase, never on the gentle track, not after a wake-up night, and not while
nightmares or sleep paralysis recur or after a mood or energy dip (v0.7.0, `08`). The
noon limit and the 90 min cap are conservative design choices to protect night
sleep, not tested values (see `open-questions.md`). Lab morning naps start at
7:00–8:00 and end by 11:30, inside the app's window.

## Sleep hygiene baseline

Regular sleep/wake times, sufficient total sleep, limited late caffeine and
alcohol (alcohol suppresses REM early in the night and fragments sleep later).
These are general sleep-medicine recommendations, not lucid-dream-specific
findings, but they protect the REM supply the protocol depends on.

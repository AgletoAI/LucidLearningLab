# 12 — Cross-Field Bridges

Lucid-dream research is small. Neighbouring fields (sleep-onset dream incubation,
memory reactivation, insomnia science, motor learning, behaviour change) are
larger and have already found mechanisms that lucid dreaming may need too. This
file records what we carried across, how strong the evidence is *after* the
crossing, and how the app checks it on each user's own data.

**Method.** For each technique that works in a neighbouring field:
1. What mechanism does it use?
2. Does lucid dreaming need the same mechanism (a pre-sleep intention that reaches
   the dream; fast sleep onset; a plan once lucid)?
3. Can a phone deliver it with no hardware, no account and no upload?
4. What is the evidence once moved across? Usually weaker than in the source
   field, and we say so.

A bridge is a hypothesis, not a result. Nothing here has been tested *for lucid
dreaming* in the form the app uses it. Each feature therefore logs the data the
user needs to judge it for themselves (see "How the app checks each bridge").

## The bridges

| # | Source field → finding | Bridge to lucid dreaming | App feature | Grade after crossing |
|---|---|---|---|---|
| 1 | Dream incubation at sleep onset (Haar Horowitz 2026; Bellaiche 2024) | A prompt at sleep onset steers content; make the prompted theme the *recognition cue* ("when you see X, this is a dream") | **Dream seed** + soft spoken prompts after the wake-up | C (content steering) / D (effect on lucidity) |
| 2 | Own-voice audio during sleep (Castaldo & Holzman 1967, via Bellaiche 2024) | Self-voiced prompts may incubate best and need no cloud TTS | **Own-voice prompt** recorded on the phone | C/D 🔍 |
| 3 | Mental Concept Reactivation (Wick & Rasch 2026) | Whatever is held at bedtime is replayed in sleep, so hold a calm, specific intention | Calm bedtime wording, no pressure framing | D (hypothesis) |
| 4 | Slow-paced breathing and sleep-onset latency (Alaya 2026; Çufalı 2026 preprint) | Fast return to sleep is the best-supported predictor of success (`02`) | **"Still awake? Slow breathing"** aid after the wake-up | C for the aim, D for the exact timing |
| 5 | Implementation intentions (Gollwitzer & Sheeran 2006) | Pre-decide what to do on becoming lucid; excitement is named as a cause of premature awakening (§5) | **"When I realise I'm dreaming, I will first…"** added to MILD | B (generic) / D (lucid-specific) |
| 6 | Dream self-efficacy (Youngren 2025) | Early, visible wins sustain a months-long habit (`09`: ~78% attrition in ILDIS) | **Dream seeds** progress card: "did the seed show up?" | C/D |
| 7 | Spaced learning (general learning science; not re-verified in this pass) | The cue–mindset pairing should be practised across days, not only at bedtime | Daytime reality checks can **play the cue first**; weekly count | D |
| 8 | Reality monitoring / continuity (theory only, no source verified) | Dream scenes often lack a believable backstory | "How did I get here?" in each check (user-requested) | D |

## 1–2. Sleep-onset incubation and the dream seed

**What was verified**
- Haar Horowitz et al. (2026, *Front. Sleep*, pilot): verbal prompts at sleep onset
  (with serial awakenings) steer hypnagogic content, and the pilot asked whether
  the effect carries into REM. All 11 participants incubated the target theme at
  sleep onset; 8 reached REM; 4 of those 8 (50%) incorporated the target into the
  first REM dream and 5 (63%) into a later REM dream. The abstract describes no control condition.
  **Grade C** (pilot, N=11), 🔍 numbers from the abstract.
- Bellaiche et al. (2024, *Front. Sleep*): "Dormio Light" works **remotely, with no
  sensors**: N=80 recorded prompts in their own voices ("think of a Fork/Tree"),
  were cued four times over an hour-long period, and reported content specific to
  the cue, with incubation rates "comparable to those found in laboratory-based
  studies". **Grade C** (single study, self-report, waking-state report after a
  hypnagogic period, not an overnight dream).
- Bellaiche also quotes Castaldo & Holzman (1967) for own-voice audio incubating
  dream content, and Lacaux et al. (2021) for 83% of people who spent ≥15 s in
  hypnagogia finding a hidden rule vs 30% awake and 14% in N2. Both are secondary
  citations **🔍** and are not relied on by the app.

**The bridge.** MILD works because an intention is rehearsed shortly before sleep
(prospective memory, `02`). Incubation shows that the same window is open to
*content*, not just intention. So the evening screen takes an optional **seed** (a
theme to expect, with the user's own dreamsigns offered as chips). Seed and
cue are the same thing: "if you see X, that is your cue: this is a dream."

**What the app does**
- Guided technique ends with a short seed tail (hold a light picture of the seed).
- After a wake-up, at 3, 6, 10 and 15 minutes after returning to bed, a soft prompt
  ("Remember to think of X. When you see it, you will realise: this is a dream.")
  is spoken by an on-device voice or plays the user's own recording. Then silence.
  A prompt more than 2 minutes late (phone asleep) is skipped, not played late.
- Everything stays on the phone. The own-voice recording is a normal local audio
  record, included in the export, deletable in Settings.

**Why sparse and silent after 15 minutes.** The cost is real: ILDIS found that
falling asleep within 10 minutes predicted lucid nights (18.3% vs 11.1%), so a
prompt stream that keeps people awake would defeat its own purpose. The lab
studies used serial awakenings, which a home user cannot do; the app drops that
part. **Whether unattended prompts help lucidity, and whether they slow sleep,
is untested.** The app logs both (seed hit rate; minutes to fall asleep).

## 3. Mental Concept Reactivation

Wick & Rasch (2026, *J Sleep Res*) propose that mental concepts (thoughts,
expectations, intentions, emotions) activated before sleep are spontaneously
reactivated during sleep, more strongly the more self-relevant they are, and that
this affects restoration and sleep parameters. It is explicitly a **hypothesis**
(the abstract describes supporting studies from the authors' lab; they are not
summarised here because they were not read). It rhymes with targeted memory and
lucidity reactivation: the sleeping brain replays what was held at bedtime.

**Design consequence (Grade D).** Bedtime wording should leave a calm, specific
intention to be replayed, not "I MUST become lucid or I fail". The evening card
says so in one line. This also fits the product guardrail of no pressure or
loss-framed messaging.

## 4. Slow breathing and falling back asleep

- Alaya et al. (2026, *Life*, RCT, N=30): a package of progressive phone
  restriction, psychoeducation and a **nightly slow-paced breathing routine** improved
  actigraphy sleep efficiency (d = 0.78) and sleep-onset latency (d = 0.72) more than
  standard phone restriction. The breathing cannot be separated from the package.
  **Grade C, 🔍** (numbers from the abstract).
- Çufalı et al. (2026, preprint, N=72 randomised, 70 analysed): 30 min of slow music
  with paced breathing in the first 15 min before a sleep study shortened
  sleep-onset latency (median 8.8 vs 17.8 min). Preprint, one centre, sleep-lab
  setting. **Grade C, 🔍.**
- Two 2026 meta-analyses of progressive muscle relaxation and sleep quality
  (Li et al. *Front. Public Health*; Donato et al. *J Psychosom Res*) exist; only
  their abstracts' opening lines were read, so **their results are not used**. PMR is
  on the backlog, not in the app.

**Bridge.** The best predictor of success after a wake-up is falling asleep fast.
A wake-up night is also when people lie awake irritated. So the Night screen offers
a **Still awake? slow breathing** stage: a dark, eyes-closed pacer (4 s in, 6 s out,
about six breaths a minute, soft low ticks) that returns to sleep mode when done.
The pacing is a **design choice (D)**: roughly six breaths a minute is the common
"slow-paced breathing" rate, not a value taken from the two studies above.

**Own-data check.** Progress compares minutes-to-sleep with and without the aid
once there are three nights of each. It is explicitly not a trial: people reach for
the aid on bad nights, which biases the comparison *against* it.

## 5. Implementation intentions: "when I'm lucid, I will first…"

Gollwitzer & Sheeran (2006) is already the basis of the app's habit cues (`09`).
Lucid dreams often end quickly: a review of dream-control strategies reports
excitement as a cause of premature awakening and notes that control strategies
have not been rigorously tested (Bonamino & Peters 2026, see `open-questions.md`).
A small lab study of dart practice in lucid dreams found that only the dreamers
with **few distractions** improved (18%; n = 4 vs 5, pilot; Schädlich et al. 2017 🔍 abstract),
which suggests why a plan helps; it does not test the plan.

**What the app does.** One optional field in Settings ("When I realise I'm dreaming,
I will first…", 80 characters). It is appended to the MILD script after the
eye-signal visualisation ("see yourself doing what you decided … calm, unhurried")
and shown at the wake-up. **Grade B** that pre-deciding the next move helps people
follow through in general; **D** for lucid dreams specifically.

## 6. Dream self-efficacy and early wins

Youngren et al. (2025, *Sleep Advances*, N=25, nap, no control group): people
reported significantly higher dream self-efficacy (feeling in control of their
dreams) after a sleep-onset incubation protocol. Preliminary. 🔍 (abstract only).

**Bridge.** The research on engagement (`09`) says the first weeks decide whether a
habit forms, and the first lucid dream may take weeks. A seed that *shows up* is a
measurable win within days, and it is the same skill (a pre-sleep intention
reaching the dream). The Progress screen shows the seed hit rate. The morning asks
one question ("Did X show up in a dream you remember?") and the answer is private.
**Grade C/D.** The card says "one small study, 25 people, no control group".

## 7. Spaced cue pairing

The cue-training session pairs a sound with a lucidity check (`05`). In learning
science, spaced practice generally beats a single massed block; this was **not
re-verified in this pass** and is therefore Grade D here. The reality-check screen
now starts with the cue sound when cues are on ("Play the cue and begin", or "Check
without the sound"), logs that the check was cue-paired, and shows a count for the
last 7 days. No target dose is claimed.

## 8. "How did I get here?"

The user asked for this as part of each check. The usual rationale is that dream
scenes begin mid-story with no plausible route to the present, so asking for the
route is a test the dream tends to fail. We found **no controlled test** and no
source to cite; it stays Grade D, harmless and cheap, and is described as such.

## How the app checks each bridge on the user's own data

| Bridge | What is logged (local only) | Shown in |
|---|---|---|
| Seed | seed text, "did it show up?" | Progress → Dream seeds |
| Own voice / prompts | minutes to fall asleep on wake-up nights | Progress → Slow breathing (and the nights list) |
| Breathing aid | used or not, minutes to sleep | Progress → Slow breathing |
| Cue pairing | cue-paired checks | Reality check done screen |
| Cue in REM | "heard the cue in a dream" marker; "did a cue wake you?" | Capture; volume lowers after "yes" |
| Lucid goal | the goal is in the MILD script | Settings |

Together with the existing A/B cue nights (`10`), a user can see after a few weeks
which of these did nothing for them and switch it off.

## Ideas considered, not built

| Idea | Why not (yet) |
|---|---|
| Audio- or movement-based REM detection to time cues | Needs microphone/sensor permissions and accuracy data we do not have; REM staging varies widely by device (`05`). Backlog. |
| Progressive muscle relaxation / "cognitive shuffle" at sleep onset | Meta-analysis results unread (PMR); no source read for the shuffle. Backlog. |
| Imagery-rehearsal nightmare module | Stronger evidence than lucid-dream therapy for nightmares (`open-questions.md`), but a clinical branch with its own safety design. Candidate. |
| "Spot the impossible" bizarreness game for daytime practice | Plausible and fun; Grade D, no test. Candidate after seed and cue data come in. |
| tACS and other stimulation | Unreplicated, hardware, regulatory (`05`). Out of scope. |

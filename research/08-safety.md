# 08 — Safety and Guardrails

A product whose explicit goal is "make the user comply" needs explicit limits.

## Known and hypothesised risks

| Risk | Evidence | Guardrail |
|------|----------|-----------|
| **Sleep loss / fragmentation** from frequent WBTB and cue awakenings | **Finan, Quartana & Smith (2015, *Sleep*)**: forced night awakenings lowered *positive mood* more than equivalent sleep restriction, emerging after the **second consecutive night**, mediated by lost slow-wave sleep. **Grade A** (healthy adults). ILDIS found no sleep-quality harm over 1 week. | **No back-to-back WBTB nights.** Cap frequency; daily sleepiness/mood check; auto-throttle; never schedule on short-sleep nights. |
| **Blurred reality–fantasy boundaries / dissociation** | **Aviram & Soffer-Dudek (2018, Front Psychol 9:384)**: LD *frequency* was unrelated to psychopathology and LD *intensity* (control, certainty, positive emotion) was linked to *fewer* symptoms — but **deliberate induction predicted increases in dissociation and schizotypy over 2 months** (n=78) and was associated with more sleep problems. Soffer-Dudek (2020) frames these as hypotheses that need testing. **Grade B/C.** | Screen for psychosis / dissociative history; periodic brief dissociation check-in (validated short scale); "pause" mode; resources. Favour quality/positive experience over raw frequency. |
| **Sleep paralysis & frightening hypnagogia** | Sleep paralysis is predicted by poor sleep quality, anxiety and stress; dissociative experiences predict both SP and lucid dreaming (Denis & Poerio, 2017). Sleep disruption can induce SP. Common anecdotally with wake-initiated techniques and WBTB. **Grade B.** | Psychoeducation (harmless, transient, how to exit); WILD/FILD opt-in only; throttle when sleep quality or stress is poor. |
| **Nightmares** | Galantamine case reports; WBTB can intensify vivid dreaming. | Nightmare tracking; galantamine information is gated; lucid dreaming is itself used as a nightmare therapy, so route to that content. |
| **Obsession / anxiety about performance** | Plausible; aggressive gamification amplifies it. | No shaming; streak forgiveness; frame "no lucid dream" nights as normal. |
| **Pharmacological harm** | Galantamine side effects & interactions. | Information only, doctor-gated. |
| **Medication/condition interactions** | Narcolepsy, epilepsy, bipolar disorder (sleep disruption can trigger mania), PTSD, insomnia. | Onboarding screen with "consult a professional" pathways; conservative defaults for flagged users. |

## Who should not use the aggressive protocol (default-off for these)

- Diagnosed bipolar disorder, psychosis/schizophrenia spectrum, dissociative
  disorders, epilepsy, untreated insomnia or sleep apnoea.
- Pregnancy (for any supplement/drug content).
- Shift workers / people with irregular sleep: needs a custom schedule.
- Under-18s: product decision needed (likely exclude or a gentle mode).

These are precautionary product rules derived from general sleep and
psychiatric knowledge, not from lucid-dream-specific trials.

## Product rules added in the v0.7.0 audit

All three are **product judgements** (a precaution, not a tested rule), built on
the Aviram & Soffer-Dudek (2018) finding above (deliberate induction predicted more
dissociation over two months, Grade B/C):

- **A pause is a pause.** While practice is paused, including the pause the monthly
  check-in starts, the app sends no reminders at all, "Am I dreaming?" prompts
  included. (It used to keep sending them.)
- **No repeated "Am I dreaming?" prompts** for people who ticked the dissociation
  or psychosis items, unless they chose the full protocol. Bedtime techniques and
  the journal remain.
- **Naps follow the night-time signals.** The morning nap is not offered while
  nightmares or sleep paralysis recur (2+ days in 7) or after a mood or energy dip,
  the same signals that pause night wake-ups.
- Enforcement starts at **Gentle** (opt-in, user-authored).

## Evidence check on the reality-check hold (v0.8.0 pass)

The v0.7.0 rule (no repeated "Am I dreaming?" prompts for people who flagged dissociation
or psychosis, unless they chose the full protocol) rested on one study. A second search
found no direct evidence either way:

- **No study tests daytime reality checks as a practice** for derealization, dissociation
  or psychosis. The question is open, not answered. (A few searches, not a systematic review.)
- Indirect evidence, all observational:

| Source | What it found | Design | Grade |
|---|---|---|---|
| Aviram & Soffer-Dudek 2018 | Deliberate induction (all methods, not reality checks alone) predicted more dissociation and schizotypy over 2 months | Prospective, n=78 | B/C |
| Stumbrys (survey, 🔍 year unconfirmed) | Lucid-dream frequency unrelated to total dissociation or total sleep-quality score; linked to a higher *derealization* facet and fewer memory-disturbance facets; more sleep disturbances but better subjective sleep quality; lucid dreamers and the deliberately-induced share had higher well-being | Cross-sectional, n=489, self-selected online | C (direction unknown) |
| Mota et al. 2016, via Vallat & Ruby 🔍 | Lucid-dream practice "may further empower" delusions and hallucinations in a psychotic population | Not read | D |
| Vallat & Ruby 2019 | Possible harm to sleep and health from induction; "only a handful of studies" on downsides; reality checks and dissociation not discussed | Opinion paper | D |

- **Why the rule stays.** The benefit is small: reality checks on their own did not produce
  lucid dreams in short trials ([02](02-induction-techniques.md)), and the bedtime
  techniques remain for everyone. The possible harm is unmeasured but would fall on the
  group the health screen already picks out. Holding back a weak habit for that group costs
  little. It is a product judgement (Grade C/D), not a finding.
- **What would change it.** A study showing that repeated reality testing does not worsen
  derealization in people who already report it. Or a study showing a clear benefit
  large enough to outweigh the unknown risk.
- **Tone.** The same survey found lucid dreaming linked to better well-being, so the app's
  wording stays calm and never frightens (no change to the text).

## Positive evidence worth noting

- ILDIS: successful induction had no adverse effect on sleep quality (1 week).
- Lucid dreaming is studied as a treatment for nightmares and PTSD. A 2025
  RCT (Yount, Wahbeh, Delorme et al., *European Journal of Trauma &
  Dissociation*; workshop n=49 vs wait-list n=50) found reduced PTSD symptoms
  and nightmare distress, sustained at one month. But roughly half of *both*
  groups had a lucid dream, and lucid dreams did not correlate with symptom
  reduction — so the benefit may not run through lucidity itself.

## What the community itself reports going wrong (Mallett et al. 2022)

A content analysis of 174 r/LucidDreaming posts (full text read) found negative
themes in 26% of posts: **sleep paralysis** (49 posts), **reality confusion** (26),
**lucid dysphoria** (25), **poor sleep** (24, from induction methods or intense
lucid dreams) and **unwanted lucid dreams** (7). MILD attempts commonly co-occurred
with sleep-paralysis phenomena. Benefits were tied to successful induction and
dream control. This is **Grade C** (two two-month windows, Reddit users), but it is
users' own account and matches the app's guardrails: sleep protection, no
consecutive wake-ups, monitoring for paralysis, confusion and dissociation, and a
one-tap pause. The app's lessons now name these. See
[13](13-community-and-anecdotal.md).


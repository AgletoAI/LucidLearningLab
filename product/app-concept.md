# App Concept — v0.1 (draft)

Goal: turn the [protocol](../protocol/core-protocol.md) into something a
person will actually follow for months. This is a starting point for the
founder's own ideas, not a finished spec.

## Feature → evidence map

| Feature | What it does | Evidence / rationale |
|---------|--------------|----------------------|
| **Dark-mode capture** | One tap from lock screen/widget/watch → voice note, auto-transcribed; red/dim UI | Recall fades fast; diary raises recall ([03](../research/03-dream-recall.md)) |
| **"No recall" tap** | Logs a morning without a dream in one tap | Keeps the daily chain alive (Lally: inconsistency, not single misses, kills habits) |
| **Dreamsign engine** | Tags → personal dreamsign list → feeds MILD targets, reality-check prompts, cue training | MILD protocol; personalisation |
| **WBTB scheduler** | Picks 2–3 non-consecutive nights based on calendar/sleep-in days; cycle-aligned alarm | [04](../research/04-sleep-timing.md); Finan 2015 |
| **Guided SSILD / MILD audio** | Fades out at sleep onset; dim, no screen | ILDIS; Dormio-style timed audio |
| **Sleep-onset logger** | One-question morning estimate (or wearable) | Strongest predictor (≤5–10 min) |
| **Adaptive engine** | Applies the protocol's adaptive rules | [Protocol](../protocol/core-protocol.md#adaptive-rules) |
| **Contextual reality checks** | Few, varied, dreamsign-linked, within a user window, throttled on ignore | RT weak alone; notification fatigue |
| **Commitment levels** | Gentle / Committed / Ulysses; friction-to-dismiss alarms; buddy reports; optional stakes | Commitment devices; SDT (user-authored) |
| **Temptation bundle** | Content unlocked only during WBTB wake period | Milkman 2014 |
| **Milestones & rolling counts** | Goal-gradient progress; "5 of last 7" not fragile streaks; streak freezes | Kivetz 2006; Silverman & Barasch 2023 |
| **Fresh start** | Lapse → offer restart on next landmark | Dai et al. 2014 |
| **Buddy / cohort** | Weekly summary to a chosen partner; optional small groups | Supportive accountability |
| **Safety layer** | Onboarding screen; daily sleepiness/mood; monthly dissociation check; auto-throttle; pause | [08](../research/08-safety.md) |
| **Personal lab** | Guided N-of-1 experiments with honest uncertainty | [10](../research/10-measurement.md) |
| **TLR-lite** (opt-in) | Pre-sleep cue training + calibrated audio cues after WBTB | Konkoly 2024 (home); contested |
| **Wearable mode** (later) | Watch REM estimate; EEG headband for REM + LRLR verification | Mallela & Mallett 2024; multi-centre study |

## The daily loop (what the user sees)

```
Evening (2 min)   → review dreamsigns · set intention · confirm tonight's plan
Night (WBTB only) → friction alarm · capture · bundled content · guided technique
Morning (1–5 min) → capture or "no recall" · lucidity rating · sleep check
Day (passive)     → a few contextual reality checks · tag dreams later
Weekly (10 min)   → review · milestone progress · next week's WBTB nights
```

## MVP scope (suggested)

1. Onboarding + safety screen + if-then plans.
2. Fast capture (voice + text), "no recall", tagging, dreamsign list.
3. Phase 1 → Phase 2 progression with WBTB scheduler and guided SSILD/MILD audio.
4. Morning check (lucidity, near-lucid markers, sleep-onset, sleep/mood).
5. Commitment levels 1–2 (friction alarm, escalating reminders).
6. Milestones + rolling counts + streak freezes.
7. Local-first, encrypted dream storage.

Later: buddy system, N-of-1 lab, TLR-lite, wearables, cohorts, LRLR verification.

## Metrics that matter

- **North star:** % of active users with ≥ 1 lucid dream per week, at weeks 4, 8, 12.
- Leading: morning capture rate, dreams recalled/week, WBTB nights completed,
  sleep-onset ≤ 10 min rate.
- Guardrails: sleep quality, daytime sleepiness, mood, dissociation screen,
  nightmare rate, uninstall reasons.
- Retention: day 7 / 30 / 90 (benchmark: most health apps lose ~70% by day 90).

## Open product questions for the founder

1. Platform: iOS first (watchOS TLR reference code exists), Android, or both?
2. How hard should Ulysses mode go? (Money stakes have legal/payment overhead.)
3. Data: local-only, or opt-in research data to improve the protocol (needs
   consent + ethics framework)?
4. Audience: novices, or people who've had a few lucid dreams? (Prior
   frequency is the strongest predictor — starting with "lapsed" lucid dreamers
   could give early wins.)
5. Monetisation that doesn't create perverse incentives (no paywalled safety
   features; no dark-pattern subscriptions).

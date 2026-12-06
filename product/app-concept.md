# App Concept — v0.1

> **Status (2026-12):** built. See [`app/`](../app/README.md) and the section
> [Decisions and build status](#decisions-and-build-status) at the end.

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
| **Safety, tightened (v0.7.0)** | A pause silences every reminder; no daytime "Am I dreaming?" prompts for dissociation or psychosis flags; naps follow the night-time signals; enforcement starts at Gentle; restore is all-or-nothing | Product judgements built on Aviram & Soffer-Dudek 2018 ([08](../research/08-safety.md); [audit](audit-v0.7.md)) |
| **"2-minute read" card** | One unread lesson at a time on Today, matched to the phase | Lessons were easy to miss; evidence label on every lesson |
| **Personal lab** | Guided N-of-1 experiments with honest uncertainty | [10](../research/10-measurement.md) |
| **TLR-lite** (opt-in) | 8-round bedtime reality-check training tied to a sound cue; the same cue replayed after WBTB or in estimated late-night REM; morning "did it wake you?" volume calibration | Konkoly 2024 (home), Carr 2023; contested. Dose of 8 and REM estimate are design choices |
| **Dream seed + sleep-onset prompts** | Optional theme set in the evening; soft spoken prompt (on-device voice or the user's own recording) at 3/6/10/15 min after a wake-up, then silence; morning "did it show up?" | Sleep-onset incubation (Haar Horowitz 2026; Bellaiche 2024), grade C; effect on lucidity untested ([12](../research/12-cross-field-bridges.md)) |
| **Slow-breathing aid** | "Still awake?" button after a wake-up: dark, eyes-closed 4 s in / 6 s out pacer; Progress compares time to fall asleep with and without | Paced breathing and sleep-onset latency (Alaya 2026; Çufalı 2026 preprint), grade C; pacing is a design choice |
| **Lucid plan** | "When I realise I'm dreaming I will first…" appended to MILD | Implementation intentions (Gollwitzer & Sheeran 2006), B generic / D lucid-specific |
| **Cue-first daytime checks** | Reality checks start with the cue sound; weekly count | Spaced pairing; grade D |
| **Community-derived aids** | False-awakening check on waking; open-awareness warm-up before cue training; non-visual MILD; starter dream themes; lucid first-move ideas; "quiet stretch" card (recharge week / switch technique / carry on) | Mallett 2022, Bonamino & Peters 2026, Gerhardt & Baird 2024, Ansfield 1996, forum reports; grade C/D ([13](../research/13-community-and-anecdotal.md)) |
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

## Decisions and build status

Decided by the founder: completely free and open source, no trackers, and no
user information hosted anywhere but the user's device.

Answers to the open questions above:

1. **Platform:** a local-first web app (works on any phone, including iPhone via
   Add to Home Screen) plus an Android app for exact alarms. iOS native is
   deferred because it needs a paid developer account. The iOS limits are in
   [`research/11-app-platform.md`](../research/11-app-platform.md).
2. **Ulysses mode:** friction only (longer holds, a typed reason, an alarm phrase plus a sum).
   No money stakes, because they need a payment server and fall in the coercive zone of
   [`08-behaviour-change.md`](../research/08-behaviour-change.md).
3. **Data:** local-only. No research data collection. Users can export their own data.
4. **Audience:** everyone. Experienced dreamers with good recall skip straight to Phase 2.
5. **Monetisation:** none.

| MVP item | Status |
|---|---|
| 1. Onboarding, safety screen, if-then plans | ✅ |
| 2. Fast capture (voice and text), "no recall", tags, dreamsigns | ✅ |
| 3. Phase progression, WBTB scheduler, guided SSILD/MILD | ✅ voice uses on-device speech only, with chimes as fallback |
| 4. Morning check (lucidity, markers, sleep onset, sleep and mood) | ✅ |
| 5. Commitment levels and friction alarm | ✅ all three levels |
| 6. Milestones and rolling counts | ✅ uses a "never miss twice" chain instead of streak freezes (Silverman & Barasch 2023) |
| 7. Local-first storage | ✅ IndexedDB on the device · ⏳ encryption at rest not yet; relies on device encryption |
| Weekend morning nap (optional module) | ✅ opt-in; stay up ~1 h, technique, 90 min nap alarm (Android: ringing alarm) |
| Weekly review | ✅ guided tagging of the week's dreams → dreamsigns (Today card when due) |
| Bedtime SSILD practice | ✅ offered at lights out on nights without a wake-up |
| Temptation bundle | ✅ the user's own treat plus journal highlights (recent and lucid dreams) during the wake period |
| Fresh start and lapse re-entry | ✅ no-blame "Welcome back" after 3+ days, next landmark offered |
| Alarm reliability (Android) | ✅ system alarm clock that rings until opened, survives reboots; health checks for notifications, exact alarms and battery optimisation |
| Later: N-of-1 lab | ✅ SSILD vs MILD comparison built in |
| Later: TLR-lite | ✅ opt-in, labelled experimental (Grade C) |
| Later: buddy | ✅ the user shares a weekly summary themselves; the app contacts no one |
| Later: wearables, cohorts, LRLR verification | ⏳ not started |

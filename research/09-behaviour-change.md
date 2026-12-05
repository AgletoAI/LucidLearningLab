# 09 — Behaviour Change: Making the User Actually Do It

The induction science is the easy half. The hard half is getting a person to
journal at 6 a.m. half-asleep, get up at 4 a.m. twice a week, and keep at it
for **months**, while most nights produce no lucid dream.

## The adherence problem, in numbers

| Finding | Source | Grade |
|---------|--------|-------|
| ILDIS: 1,618 completed the pre-test, **355** finished a 2-week protocol (~78% loss) | Aspy 2020 | B |
| Pooled dropout in app-based chronic-disease interventions: **43%** (95% CI 29–57); observational 49%, RCTs 40% | Meyerowitz-Katz et al. 2020, JMIR | B |
| ~71% of app users disengage within 90 days (commonly cited estimate) | Amagai et al. 2022 review | C |
| Digital CBT-I (closest analogue: nightly sleep behaviour) dropout ranges 11–62%; **adherence, not mere completion, drives outcomes** | NICE HTG624; meta-regressions | B |
| Habit automaticity takes a median **66 days** to plateau (range 18 to an extrapolated 254); missing a single day did not derail it, but inconsistent performers never formed the habit | Lally et al. 2010 | B |

**Conclusion:** the default outcome is dropout before the skill pays off.
The product has to be designed against that from day one.

## Levers with evidence

### 1. Implementation intentions ("if-then plans") — **Grade A**
Gollwitzer & Sheeran (2006) meta-analysis, 94 tests, >8,000 participants:
**d = 0.65** on goal attainment over goal intentions alone. Strongest when
self-regulation is hard and the goal is strongly held.
→ Every protocol action is set up as a specific if-then plan chosen by the user:
*"When my alarm goes at 4:30, I will sit up, switch on the red light and open
the journal."* *"When I wake from any dream, I will lie still and replay it before
moving."* Note that **MILD itself is an implementation intention** ("when I'm
dreaming, I will notice") — the app reinforces the same mental move by day and
by night.

### 2. Habit anchoring to stable cues — **Grade A**
Habits form through repetition in a **stable context**; control passes to
context cues (Wood & Neal 2007). ~43–45% of everyday behaviours are repeated
in the same context almost daily (Wood, Quinn & Kashy 2002). When context
changes, habits break (Wood, Tam & Guerrero Witt 2005).
→ Anchor each action to an existing routine (journal = before feet touch the
floor; evening intention = after brushing teeth). Put the phone/journal in the
same place every night. Expect travel and schedule changes to break the chain
and pre-plan for them ("travel mode").

### 3. Commitment devices — **Grade B**
Voluntary commitment contracts with stakes raised smoking-cessation success
(Giné, Karlan & Zinman 2010, CARES) and are associated with more weight loss on
stickK (observational; anti-charity > charity > friend referee). Caveats: the
stickK researchers have conflicts of interest; a gym study found contracts
raise attendance but may lower user welfare versus simple incentives.
→ **Opt-in, user-designed** stakes only: a pledge, a referee/buddy who gets a
weekly report, optionally a monetary stake. Never default-on.

### 4. Temptation bundling — **Grade B**
Pairing a "should" with a "want" raised gym attendance (Milkman et al. 2014;
large follow-up N=6,792: +10–14% weekly workout likelihood).
→ Make the WBTB wake period something the user *looks forward to*: a favourite
dream-themed podcast/audiobook/story available **only** during WBTB; their own
journal highlights; a curated lucid-dream reading.

### 5. Fresh-start effect — **Grade B**
People are more likely to start goal behaviour after temporal landmarks (new
week, month, birthday, semester) (Dai, Milkman & Riis 2014).
→ Time onboarding, phase transitions and "restart" offers to landmarks. After a
lapse, offer a fresh start *on the next Monday / 1st of the month*, not a guilt
trip.

### 6. Goal-gradient & endowed progress — **Grade B**
Effort accelerates as a goal approaches; giving people a head start (12-stamp
card with 2 pre-filled) speeds completion (Kivetz, Urminsky & Zheng 2006;
Nunes & Drèze 2006).
→ Break the long road into **short, completable milestones** (e.g., "7 dreams
recorded", "first dreamsign identified", "3 WBTB sessions") and start the user
with endowed progress from onboarding tasks.

### 7. Streaks — **Grade B, double-edged**
Streaks motivate, but **broken streaks demotivate and people drop off; messaging
that dwells on the broken streak tends to fail** (Silverman & Barasch 2023,
JCR). Users can come to value the streak over the underlying activity.
→ Streak only the cheapest daily action (morning journal entry, where "no
recall" counts). Build in **streak freezes / repair**, and measure progress with
rolling counts ("5 of the last 7 days") that recover naturally after a miss.
Never send "You lost your streak!" messages.

### 8. Just-in-time prompts & notification fatigue — **Grade B/C**
Receptivity-aware timing improves responses (up to +36% in one study) and
habituation/alert fatigue is a well-documented failure mode of prompt-based
interventions. User-chosen delivery windows reduce disturbance.
→ Reality-check prompts: low frequency, varied, context-tied, inside a user-set
window, throttled when ignored. Better to fire 4 prompts that get answered than
12 that train the user to swipe them away.

### 9. Social support & accountability — **Grade B/C**
"Supportive accountability" (social presence + accountability) improves
adherence to digital interventions; partner-based tracking helped weight loss
over 36 weeks while gamification alone did not (LOSE IT trial). Human feedback
lowers dropout in depression-app trials.
→ Buddy system / small cohorts / a "dream partner" who sees your weekly
summary (not your dream content unless shared).

### 10. Autonomy vs control (Self-Determination Theory) — **Grade A (general)**
Rewards experienced as **controlling** reduce intrinsic motivation; rewards
experienced as **informational** (competence feedback) can enhance it (Deci,
Koestner & Ryan 1999 meta-analysis of 128 experiments; contested but robust in
the core).
→ The user must feel they are **the author of the coercion**. Hard enforcement
is acceptable when the user *chose* it ("Ulysses contract" settings), with an
easy, guilt-free way to renegotiate. Feedback should emphasise skill growth
("your recall doubled") rather than points.

## "Make it hard to dismiss" — the mechanisms, ranked by ethics

| Mechanism | Example | Verdict |
|-----------|---------|---------|
| Friction-to-dismiss on WBTB alarm | Must open journal / answer a question / scan a QR code in another room to silence | ✅ Opt-in. Classic, effective, user-chosen. |
| Pre-commitment with stakes | Pledge, buddy report, optional money | ✅ Opt-in, user-designed. |
| Escalating reminders for the morning journal | Gentle → firmer → widget nag, all inside user's window | ✅ With throttling. |
| "Mission briefing" on unlock in the morning | First screen of the day is the journal prompt | ✅ Opt-in (focus/lock-screen integration). |
| Streak freezes earned by practice | Protects against all-or-nothing collapse | ✅ |
| Guilt, shame or loss-framed nags ("you're failing") | — | ❌ Backfires (broken-streak research) and harms wellbeing. |
| Hiding the off switch / hard-to-cancel subscription | — | ❌ Dark pattern (FTC 2022 staff report); legal and trust risk. |
| Forcing nightly sleep interruption | — | ❌ Harms mood (Finan 2015) and is a safety issue. |

## Design principles (summary)

1. **Minimum viable daily action** must survive the worst day: one tap or one
   voice note.
2. **User-authored enforcement**: strong, but chosen and renegotiable.
3. **Celebrate leading indicators**, not just lucid dreams.
4. **Plan for lapses** (travel, illness, kids): pause modes and fresh starts,
   never a reset to zero.
5. **Spend notification budget carefully**; every ignored prompt teaches
   ignoring.
6. **Protect sleep** — it is the raw material.

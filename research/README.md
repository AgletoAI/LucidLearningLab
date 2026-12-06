# Research Base

This folder is the evidence backbone of Lucid Learning Lab. Every feature in the
protocol and the app should trace back to a claim in here, and every claim in
here should trace back to a source in [`references.md`](references.md).

## Documents

| # | File | Question it answers |
|---|------|---------------------|
| 01 | [foundations.md](01-foundations.md) | What is a lucid dream, how common is it, what happens in the brain, how is it verified? |
| 02 | [induction-techniques.md](02-induction-techniques.md) | Which induction techniques work, by how much, and in what combination? |
| 03 | [dream-recall.md](03-dream-recall.md) | How do we raise dream recall, the gateway skill? |
| 04 | [sleep-timing.md](04-sleep-timing.md) | When in the night should we intervene, and what does it cost? |
| 05 | [cue-technology.md](05-cue-technology.md) | What do sensory cues, wearables and brain stimulation add? |
| 06 | [pharmacology.md](06-pharmacology.md) | What does the evidence say about galantamine, B6 and other substances? |
| 07 | [individual-differences.md](07-individual-differences.md) | Who succeeds, and what predicts success? |
| 08 | [safety.md](08-safety.md) | What can go wrong, and what guardrails do we need? |
| 09 | [behaviour-change.md](09-behaviour-change.md) | How do we make a user actually do the work, every day, for months? |
| 10 | [measurement.md](10-measurement.md) | How do we measure progress honestly and run personal experiments? |
| 11 | [app-platform.md](11-app-platform.md) | Which platform constraints (storage, alarms, background limits) shape the app? |
| 12 | [cross-field-bridges.md](12-cross-field-bridges.md) | What did neighbouring fields (incubation, memory, insomnia science) add, and how strong is it once carried across? |
| 13 | [community-and-anecdotal.md](13-community-and-anecdotal.md) | What does the lucid-dreaming community know that trials have not tested, and what survives the evidence? |
| 14 | [unexplored-combinations.md](14-unexplored-combinations.md) | Which combinations of what we already know fit well but are rarely combined, and which are worth a cheap test? (A hypothesis generator; Grade D.) |
| -- | [open-questions.md](open-questions.md) | What is unknown, contested or still unverified? |
| -- | [references.md](references.md) | The bibliography. |
| -- | [research-log.md](research-log.md) | What each research / cross-reference round found and changed. |

## Evidence grading

Each claim that matters for design decisions carries a grade:

| Grade | Meaning |
|-------|---------|
| **A** | Replicated, or a controlled study with signal-verified outcomes (eye-signal in polysomnography / EEG). |
| **B** | At least one controlled or large prospective study with self-report outcomes. |
| **C** | Small, uncontrolled, single-lab, preprint, or strongly theory-driven. |
| **D** | Practitioner lore / anecdote. Plausible, untested. Use only where cheap and harmless. |

## Verification status

The first research passes (Dec 2026: an initial survey, then 3 research, 3
cross-referencing and 3 follow-up rounds — see [research-log.md](research-log.md))
were done via web search; full texts on PubMed /
PMC / bioRxiv could not be fetched from the build environment. Numbers marked
**🔍** were confirmed only from abstracts or secondary reporting and must be checked
against the full paper before being shown to users as facts. See
[`open-questions.md`](open-questions.md#verification-backlog).

## The one-paragraph summary

The best-supported recipe for a non-selected adult is: **build dream recall
first, then combine a mid-night awakening (Wake Back To Bed, ~4.5–6 h after sleep
onset) with a short mental-rehearsal technique (MILD or SSILD) and fall back asleep
quickly.** That combination produces lucid dreams on a meaningful fraction of
attempts within a week in large field studies (~1 night in 6 on average; ~46%
of attempts when the user falls asleep within 5 minutes), and in sleep-lab
studies where lucidity is verified by eye signals. Daytime reality testing
alone does not work, even over four weeks. Sensory cues during REM (TLR) look
promising but results conflict; galantamine works in one strong trial but is a
prescription drug. Interrupted sleep must be rationed — **never on consecutive
nights** — because forced awakenings hit mood hard. The largest practical
failure mode is not technique choice — it is **adherence** (ILDIS lost ~78% of
volunteers within two weeks). That makes behaviour design as important as the
induction science.

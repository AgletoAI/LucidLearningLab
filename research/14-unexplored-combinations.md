# 14. Unexplored combinations (an "alien space" search of our own research)

**Question:** which combinations of the ideas in `01`–`13` fit together well but are rarely
considered together, so are worth a cheap test?

**Status:** hypothesis generation. Everything here is **Grade D** until tested. Nothing in the app changes because of this file.

## Method, and what was borrowed

Borrowed from *The Alien Space of Science* (Hernandez; arXiv 2603.01092; code and data at
github.com/alejandrohdez00/alien-space-of-science, whose README and pipeline code were read in full for this note; the paper itself was not read, so its results are not cited as findings here):

1. **Atoms.** Break the field into small idea atoms.
2. **Coherence.** Score how well a combination of atoms fits together.
3. **Availability.** Score how often those atoms already appear together in what is known.
4. **Select** combinations with high coherence and low availability: `score = (1−β)·z(coherence) + β·z(unavailability)`, β = 0.7. Only the better-fitting half of the candidates compete.
5. **Reconstruct.** Turn each selected combination into a concrete, testable proposal.

What was done differently, and why it is weaker (the original uses 16,068 papers, a trained
transformer and an author model; none of that was feasible or needed here):

| Step | Original | Here | Weakness |
|---|---|---|---|
| Atoms | LLM-extracted from papers | 23 atoms written by hand from `01`–`13`, in three slots: *when*, *what you do*, *how it is delivered or supported* | My choices shape every result |
| Coherence | Trained model | Rules: shared mechanism tags, usable sleep state, 9 hand-set fit adjustments with stated reasons | Reflects my beliefs, not data |
| Availability | Whether any one author holds all atoms | Co-mention in our own research files, corrected for how common each atom is | Measures how *we* wrote, not the literature |
| Reconstruction | LLM | Written below by hand | None beyond the above |

Because both scores are proxies built from the same reading, the ranking is a prompt for
thought, not evidence. The script is `tools/alien_combinations.py` (standard library only, deterministic).

```bash
python3 research/tools/alien_combinations.py --beta 0.7 --top 12
```

## What it found

324 candidate triples (atoms mentioned fewer than 5 times are dropped as too thinly covered to call
"unexplored"). The 12 selected at β = 0.7 have a mean coherence of 4.1 against 1.3 for all candidates
and sit far below average availability, so the filter does what it is built to do. At β = 0.4
six of the twelve are the same. One combination is first at both settings.

Checked against the app and `12` (which the script cannot see), the top results sort into three groups:

| Group | Combination | Note |
|---|---|---|
| **Already built, not written up together** | Sleep onset + "when lucid, first…" plan + learned cue | MILD carries the plan; the cue plays at lights out (`05`, `12` bridge 5) |
| | Wake-back-to-bed + slow breathing + spoken guide | "Still awake? Slow breathing" aid (`12` bridge 4) |
| | Daytime + plan + learned cue | Daytime checks can play the cue first (`12` bridge 7) |
| **New, cheap, testable** | **Daytime + "how did I get here?" + personal dreamsigns** (first at both β) | Below |
| **Plausible, but not for the app** | Sleep onset + open attention + learned cue | The cue evidence is for REM; a cue at sleep onset could wake people (`05`). Needs lab data |
| **Variants of what exists** | Nap + open attention + spoken guide | SSILD is already a guided attention routine; adds little |

That three of the top results were features already built from the cross-field pass is a weak
sanity check of the method (it surfaces fits we also found by reading), and also shows the
availability score only knows what the files say together.

## Proposal: dreamsign-anchored checks (hypothesis, Grade D)

**Idea.** Today dreamsigns are used only at night (in MILD). Reality-check prompts by day are
timed at random and say nothing personal. Combine the three atoms: each prompt names one of the
user's own top dreamsigns ("Look out for: *water*") and asks the "how did I get here?" question.
The aim is a check linked to the things that actually recur in that person's dreams, instead of a check that has no link to anything.

**Why it might work (the parts are not new, the pairing is).**
- If-then plans tied to a specific cue work better than undirected goals in general (Gollwitzer & Sheeran 2006; `09` lever 1, Grade A for behaviour in general; for lucid dreaming, D).
- Habits form faster on a meaningful, stable cue than on a random clock time (`09` lever 2).
- Reality checks alone gave nothing over four weeks (`02`, Grade B, negative). Whether tying them to personal dreamsigns would change that is the untested question here; no source gives a reason either way.

**Why it might not.** A prompt naming a dreamsign may only add reading time. Priming a theme could shift dream content without raising lucidity (`12`: content steering C, lucidity effect D). Nothing here can detect the dreamsign in waking life; the app would only remind.

**How to test it (uses the existing personal-experiment tools, `10`).**
- ABAB over eight weeks: weeks A = current prompts, weeks B = prompts that name a dreamsign. The user can start it themselves; nothing runs unless they opt in.
- Primary outcome: lucid dreams per week. Second: dreamsign appeared in a dream (derivable from the journal tags the dreamsigns come from; the exact counting rule is still to be written). Third: prompts answered.
- Read the result as one person's data. With a few weeks of data a difference will usually be noise (`10`), and the app should say so.

**Guardrail check.** No change to nights, wake-ups or notification count (`09` on fatigue), no new wording that shames a missed prompt, no change to the reality-check hold rule (`08`). It uses only text the user already wrote.

## Not done

- A proper availability measure from the real literature (a few hundred abstracts, even by hand) would test whether "rarely together in our files" means "rarely studied". Added to `open-questions.md`.
- The coherence rules should be reviewed by someone who has run lucid-dream studies.
- The proposal has not been built. If wanted, it is a small change to the prompt text plus an on/off setting and a two-arm experiment record.

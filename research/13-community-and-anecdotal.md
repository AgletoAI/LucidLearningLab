# 13 — Community Knowledge and Anecdotal Evidence

Lucid dreamers have been trading methods online since the 1990s, years ahead of
the laboratories. This file asks: **what does that community know that the trials
have not (yet) tested, which of it survives contact with the research, and what
should the app do about it?**

Everything here that comes only from a forum, manual or blog is **Grade D**
(practitioner lore, plausible, untested). A community idea moves up a grade only
where a study backs it, and says so.

## What was read, and what could not be

| Source | Status |
|---|---|
| Mallett, Sowin, Raider, Konkoly & Paller (2022, *Sleep Advances*): content analysis of 400 r/LucidDreaming posts | **Full text read** (Methods, Results, Limitations) |
| Bonamino & Peters (2026, *J Sleep Res*): dream-control review, includes the strategies lucid dreamers report | Full text read (strategies, challenges sections) |
| LD4all "Pocket Guide to Lucid Dreaming" (pasQuale, 1996 site; a 2004 guide revised 2026) | Read (most verbatim) |
| "Dream Views Manual (Part 2)" (rentry.co compilation of forum guides, 2025) | About 60% verbatim; the middle ~100k characters only via a tool summary, **not relied on** |
| Six LD4all forum threads (dry spells, CAT, "wanting it too much", 2002–2020) | Read; quotes are short, paraphrase otherwise |
| Reddit (r/LucidDreaming wiki, top posts), DreamViews, World of Lucid Dreaming | **Blocked** (fetch refused or 403). Nothing here is quoted from them |
| Abstracts only: Gerhardt & Baird 2024, Garcia-Campayo 2022, Signorelli 2026, Morris 2026, Ansfield 1996, Stickgold 2000 | 🔍 |
| Secondary summaries only: Buzzi 2011/2019, Gackenbach gaming papers, Dawes 2020 aphantasia, typical-dream surveys, sleep-paralysis reviews | 🔍 |

The communities we could not read (Reddit and DreamViews are the biggest) are the
ones most worth returning to; see `open-questions.md`.

## The best data we have on the community itself

**Mallett et al. 2022.** 400 posts were sampled (the first 200 of April 2019 and
of July 2019); 174 had themes agreed by all three coders, from 166 users. Of these,
24% had a positive theme and 26% a negative one. Counts of posts per theme:

| Positive | n | Negative | n |
|---|---|---|---|
| Dream enhancement (fun, vividness, flying) | 69 | Sleep paralysis | 49 |
| Positive waking mood | 29 | Reality confusion | 26 |
| Nightmare resolution | 17 | Lucid dysphoria | 25 |
| Rehearsal (practising skills) | 5 | Poor sleep | 24 |
| Creativity / insight | 2 | Unwanted lucid dreams | 7 |

- Positive posts were tied to having **attained lucidity and dream control** (the
  paper's title: benefits are tied to successful induction and dream control).
- **Poor sleep came from two routes:** induction methods that cost sleep, and
  intense lucid dreams. The authors call sleep loss from induction methods a
  motivation for better induction methods.
- MILD attempts commonly co-occurred with sleep-paralysis phenomena in the posts.
- Just over half of the coded posts had no positive or negative theme, and most of
  those were about induction methods and were **not analysed**: the paper's
  biggest unused resource.
- Limits: two two-month windows, Reddit's young, mostly male, gamer-leaning users
  (speculated), some posts may be trolling or help requests. **Grade C** for what
  the community says about itself.

**What it means for the app.** Our guardrails (never consecutive wake-ups, sleep
protection, monitoring for paralysis, dissociation and confusion, a one-tap pause)
are not abstract caution: they match what the community itself reports going wrong.
Also, most people seek lucid dreams for *dream enhancement* (fun, flying,
vividness), so **what to do once lucid** is the reward that keeps people practising.
Nightmare resolution is the third most common benefit, self-prescribed.

## Themes across the forums and manuals, and how they fare

### 1. "Don't want it too much" (the effort paradox)
Across LD4all (2002–2020) and the guides: first lucid dreams arrive "after I
stopped trying", "doing less is more", pushing in a dry spell "doesn't help", while
others insist on striving through (Agent11421, 2004). Mixed anecdotes, **D**.

*Research bridge.* Ansfield, Wegner & Bowser (1996): people told to fall asleep as
fast as they could took **longer** when mentally loaded (marching music) but
**shorter** under low load. The effect is conditional, but it shows that urgency
can backfire. The lucid-dream trials point the same way: in ILDIS, time spent on
the technique and the number of mantra repetitions were unrelated to success (`02`),
while Schredl & Göritz (2025) found that engagement over *years* pays off. So the
lever is regular, calm practice, not intensity. 🔍 (abstract).
**App:** calm, non-pressuring wording around falling asleep (reworded in v0.6.0);
short sessions; rest weeks (below).

### 2. Dry spells and burnout
The most common complaint in the threads: a run of lucid dreams, then nothing for
weeks (the 2020 thread: 1–2 a month for six months, then none for two). Community
explanations: lost motivation, burnout, stress, poor recall, over-trying. Remedies
reported: a **week or two off**, then fun and recall again ("vast improvements in
dream recall in a week"); learn a new technique; go back to recall; one member
reports three short lucid dreams after a 30-day structured course. Nothing is controlled.
**D.** *Related data:* ILDIS lucid rates drifted down across its practice week and
about 78% of starters did not finish (`02`, `09`).
**App (v0.6.0):** after a long quiet stretch the Today screen says it is normal and
offers three options, never a push: a recharge week (existing pause), switching
technique, or carrying on.

### 3. Check on every awakening (false awakenings)
Every WILD/DEILD/WBTB guide says to reality-check whenever you "wake up", because
the next scene may be a false awakening. Buzzi's web survey of lucid dreamers (90
respondents, self-selected) found false awakenings common: 41% at least monthly,
79% in the past month 🔍; his 2019 paper reports that they co-occur with lucid
dreams and can, via a check, lead to one 🔍. No test of the check-on-waking habit
itself. **C/D.**
**App (v0.6.0):** a one-line "are you really awake?" nose-pinch prompt on the
wake-up screen and the morning screen. Free, and tied to a real trigger (the alarm).

### 4. Open attention before sleep
Not a forum idea but a convergence: practitioners pair relaxation with calm
observation; the 2024 survey of 635 people (Gerhardt & Baird) found that **daily**
meditators reported more lucid dreams than non-frequent ones, weekly meditators did
not, and **open-monitoring** styles were positively associated 🔍. A 2022
cross-sectional study (237 people) found meditators had more peak experiences but
being a meditator did **not** predict lucidity scores 🔍. An 8-week mindfulness
course did not raise lucid frequency (Baird 2019, `02`). In 2026 a small trial
(Signorelli, 38 people, 5 weeks of diary and reality checks) added eight VR sessions
preceded by brief open-monitoring meditation: 26 lucid-like dreams vs 11 (standard
training) and 4 (unrelated VR); "lucid-like" includes semi-lucid; small, preliminary
🔍. **C** that a short open-monitoring warm-up before metacognitive practice is
worthwhile; **no** claim that meditation alone works.
**App (v0.6.0):** the bedtime cue training starts with a 45-second open-awareness
minute, then the eight rounds.

### 5. What you do while awake leaks into sleep onset
"Learn yourself lucid" (read and talk about lucid dreaming); several threads report
spontaneous lucid dreams "after talking about LDs"; WBTB guides say to go back to
bed "when lucid dreaming is all you can think about". *Research bridge:* people who
played Tetris saw it as falling-asleep imagery, even amnesic patients who could not
recall playing (Stickgold 2000, *Science*; sample sizes differ between summaries, so
none are used) 🔍, and incubation prompts at sleep onset steer content (`12`).
**C** (mechanism), **D** (for lucidity). **App:** already in the wake-period
suggestions; stated in the WBTB lesson with the grade.

### 6. Stabilising a lucid dream
Community: stay calm, rub hands, spin, "Clarity now", do not stare, expect. The 2026
review reports the strategies lucid dreamers describe and places them in a
predictive-processing frame: **excitement can end a dream** (LaBerge 1985; Sandell
2024), **staring at one point makes the image blur and may wake you** (Tholey
1983), a question like "Who are you?" can make dream strangers familiar, calm or
conciliatory behaviour tends to soften threatening figures, and expectation ("wishing
it so") works as non-agentic control. The review says all of this is **anecdotal or
retrospective, with no controlled tests**, and that people who use control strategies
more also report more disruptions. Lucid dreamers asked to re-create a scene
accomplished it only about a quarter of the time. **D**, now organised.
**App:** the "when you become lucid" lesson is rewritten around these (gaze keeps
moving; calm; ask rather than command; all labelled as reports); a starter list of
first moves for the lucid plan.

### 7. People who cannot picture things
MILD asks you to "see" yourself back in the dream. Aphantasic people (an estimated
~1% have extreme aphantasia, per a Zeman review) report **less frequent and less
vivid dreams** (Dawes 2020) 🔍, though some dream richly while blank awake. No study
tests MILD in aphantasia. SSILD (sights, sounds, body) needs no imagery.
**App (v0.6.0):** a "I don't see pictures in my mind" setting changes MILD to words
and feelings; SSILD remains the default first technique. **D** for the adaptation.

### 8. Ideas that conflict with sleep protection (not adopted)
| Idea | Source | Why not |
|---|---|---|
| **CAT** (wake 90 min early for 7 days, then alternate) | Daniel Love 2004; posted on LD4all | Up to ~10.5 h less sleep in the first week (7 × 90 min) if bedtime does not move; the "8 of 10 students" claim has no source we could find; no trial. Conflicts with sleep protection |
| Drink water before bed so that a toilet dream cues lucidity; half a glass for recall | LD4all guide | Fragments sleep; the guide itself warns of wetting the bed. No test |
| Repeated alarms through the night, polyphasic schedules | forums | Sleep loss; Finan 2015 |
| Rolling "every 7–10 minutes", "flex freeze" and other relaxation tricks | manual summary (unread) | Unverified |
| Melatonin: "too fuzzy for WILD" | manual | Substance advice; app stays information-only |
| Success claims ("tenfold", "almost 100%") | manual WBTB sections, printed without sources | No source |

### 9. Community → science: the pipeline works, slowly
**SSILD** was credited to a hobbyist (Gary Zhang, 2013, per an induction-technique
study's attribution 🔍) and was later matched with MILD in a 355-person field study and used
in the multi-centre lab study (`02`). **WBTB**, **DEILD** (staying still after waking
from a dream to re-enter) and **FILD** (finger motion at sleep onset) are of the
same lineage: DEILD and FILD have **no** controlled test in our searches. A
community idea that is cheap, safe and untested earns a place
as an *optional, labelled* experiment, never a default.

### 10. Other ideas noted
- **Video games and lucid dreaming:** Gackenbach's surveys found more lucid dreams
  and control in heavy gamers, correlational and in college samples; a later paper
  failed to replicate the bizarreness link 🔍. Not used.
- **Sleep position:** back-sleeping is linked to sleep paralysis (a clinical review;
  one student sample had 63% of episodes lying supine) 🔍; no study measures position
  with lucidity. WILD guides say "don't move". No app change.
- **Sleep paralysis ↔ lucidity:** a 2023 review found positive correlations in most
  studies 🔍. The app already screens and pauses.
- **Typical dreams** (being chased, falling, school/exams, arriving late, flying)
  are the best-documented recurring themes (Nielsen 2003; Mathes & Schredl 2014;
  Schredl 2021) 🔍. Community lists (teeth, phones, bathrooms) are folklore beyond that.
  **App (v0.6.0):** new users with no tags see these themes as dreamsign suggestions.
- **Contemplative framings:** a 2026 pilot (5 people, 7 lab nights) paired
  deity-visualisation with REM auditory reminders; two lucid dreams, one a first-ever
  lucid dream the night after the lab session, in a monastic with no lucid history
  (Morris 2026) 🔍. Exploratory; supports meaningful cue content,
  nothing more.
- **Community tasks:** LD4all runs recurring "Lucid Challenge" threads (title only
  seen). Pre-decided tasks are an implementation intention (`12` §5). **App
  (v0.6.0):** first-move suggestions for the lucid plan.

## What changed in the app (v0.6.0)

| Change | Basis | Grade |
|---|---|---|
| Wake-up "are you really awake?" check | Buzzi surveys; every WILD/WBTB guide | C/D |
| 45 s open-awareness minute opens bedtime cue training | Gerhardt & Baird 2024; Signorelli 2026 | C |
| Non-visual MILD wording setting | Dawes 2020 (aphantasia dreams less) | D |
| Typical-dream themes as starter dreamsign suggestions | Nielsen 2003; Schredl 2021 | C (themes), D (use) |
| Lucid-plan first-move suggestions | Bonamino & Peters 2026; Mallett 2022 | D |
| Quiet-stretch ("dry spell") card with three options | LD4all threads; ILDIS drift; attrition | D |
| Less pressure around falling asleep (wording) | Ansfield 1996 | C |
| Lessons: stabilising; safety (confusion, dysphoria, unwanted lucids, sleep loss); WBTB; paralysis | Mallett 2022; Bonamino & Peters 2026 | C/D, labelled |

## Still to do
- Read Reddit and DreamViews when reachable: especially posts about induction
  methods (the unanalysed majority in Mallett 2022).
- Test CAT-lite, DEILD and FILD as optional personal experiments (`10`).
- Whether the quiet-stretch options help is unknown and nothing is measured yet; a
  logged choice per card would let users compare what they picked with what followed.

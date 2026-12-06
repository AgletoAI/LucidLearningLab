#!/usr/bin/env python3
"""
Alien-style search for unexplored technique combinations (stdlib only).

Adapted from "The Alien Space of Science" (Hernandez, arXiv:2603.01092; code at
github.com/alejandrohdez00/alien-space-of-science): break a field into small idea
atoms, score combinations for COHERENCE (do the parts fit together?) and for
AVAILABILITY (how often do they already sit together in what is known?), then pick
combinations with high coherence and low availability: score = (1-b)*z(coherence) + b*z(unavailability).

What is different here, and weaker (see research/14):
  * atoms are written by hand from research/01-13, not extracted by an LLM from 16,000 papers;
  * coherence is a rule-based fit (shared mechanism, usable sleep state), not a trained transformer;
  * availability is co-mention in OUR research files, not co-authorship in the literature.
So the output is a list of hypotheses (Grade D), never a finding.

Run:  python3 research/tools/alien_combinations.py [--beta 0.7] [--top 12] [--json out.json]
"""
import argparse, itertools, json, math, re, statistics
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
# Files that describe the field. The generated notes (14) and logs are excluded so output does not feed itself.
CORPUS = [p for p in sorted(ROOT.glob('[0-1][0-9]-*.md')) if not p.name.startswith('14-')] + [ROOT.parent / 'protocol' / 'core-protocol.md']

# slot: when | what | how.  states: awake-day, awake-night, sleep-onset, in-sleep.
A = {
 # WHEN
 'wbtb':        dict(slot='when', states='awake-night sleep-onset', mech='sleep-onset-dynamics rem-pressure', rx=r'wake back to bed|WBTB', name='Wake-back-to-bed window'),
 'sleep_onset': dict(slot='when', states='sleep-onset', mech='sleep-onset-dynamics memory-reactivation', rx=r'sleep onset|hypnagog|falling asleep', name='Sleep onset'),
 'nap':         dict(slot='when', states='sleep-onset in-sleep', mech='rem-pressure sleep-onset-dynamics', rx=r'\bnap', name='Morning nap'),
 'daytime':     dict(slot='when', states='awake-day', mech='habit metacognition', rx=r'daytime|day-?time|during the day|through(out)? the day|per day|daily', name='Daytime'),
 'morning':     dict(slot='when', states='awake-day', mech='memory-encoding', rx=r'on waking|upon waking|first awakening|before you move|morning', name='First minutes after waking'),
 'rem_cue':     dict(slot='when', states='in-sleep', mech='rem-pressure sensory-gating memory-reactivation', rx=r'REM[^.]{0,60}cue|cue[^.]{0,60}REM', name='Cue during late sleep'),
 # WHAT
 'mild':        dict(slot='what', states='awake-night sleep-onset', mech='prospective-memory imagery', rx=r'\bMILD\b', name='MILD intention'),
 'ssild':       dict(slot='what', states='awake-night sleep-onset', mech='attention-cycling sensory-gating', rx=r'SSILD|senses-initiated', name='SSILD sense cycling'),
 'recall':      dict(slot='what', states='awake-night awake-day', mech='memory-encoding imagery', rx=r'dream recall|recall training|replay', name='Dream replay and recall'),
 'rc':          dict(slot='what', states='awake-day awake-night', mech='metacognition habit', rx=r'reality[- ](check|test)', name='Reality checks'),
 'if_then':     dict(slot='what', states='awake-day awake-night sleep-onset', mech='prospective-memory habit arousal-regulation', rx=r'implementation intention|if-then|when I realise', name='"When lucid, first…" plan'),
 'attention':   dict(slot='what', states='awake-day awake-night sleep-onset', mech='attention-cycling arousal-regulation metacognition', rx=r'mindful|meditation|open attention|open monitoring', name='Open attention'),
 'breathing':   dict(slot='what', states='awake-night sleep-onset', mech='arousal-regulation sleep-onset-dynamics', rx=r'slow[- ](paced )?breath', name='Slow breathing'),
 'source_q':    dict(slot='what', states='awake-day awake-night', mech='metacognition source-monitoring', rx=r'how did I get here', name='"How did I get here?"'),
 'bizarre':     dict(slot='what', states='awake-day', mech='source-monitoring metacognition', rx=r'bizarre|impossible', name='Spot-the-impossible game'),
 'seed':        dict(slot='what', states='sleep-onset awake-night', mech='imagery memory-reactivation expectancy', rx=r'dream seed|\bseed\b', name='Dream seed (theme)'),
 # HOW / SUPPORT
 'tlr':         dict(slot='how', states='in-sleep sleep-onset awake-night awake-day', mech='memory-reactivation sensory-gating', rx=r'\bTLR\b|lucidity reactivation|lucidity cue', name='Learned sound cue'),
 'own_voice':   dict(slot='how', states='sleep-onset awake-night in-sleep', mech='memory-reactivation expectancy', rx=r'own[- ]voice', name='Own recorded voice'),
 'spoken':      dict(slot='how', states='awake-night sleep-onset', mech='sensory-gating attention-cycling', rx=r'spoken|voice guide|text-to-speech|\bTTS\b', name='Spoken guide'),
 'touch':       dict(slot='how', states='awake-day in-sleep awake-night', mech='sensory-gating source-monitoring', rx=r'vibrat|vestibular|nose|tactile|pinch', name='Touch or vibration cue'),
 'spaced':      dict(slot='how', states='awake-day awake-night', mech='memory-reactivation habit', rx=r'\bspaced\b|across days|several days', name='Spaced practice over days'),
 'feedback':    dict(slot='how', states='awake-day', mech='expectancy memory-encoding', rx=r'N-of-1|early win|dream journal|journal', name='Journal feedback loop'),
 'dreamsign':   dict(slot='how', states='awake-day awake-night', mech='metacognition memory-encoding prospective-memory', rx=r'dreamsign', name='Personal dreamsigns'),
}
for k, a in A.items():
    a['states'] = set(a['states'].split()); a['mech'] = set(a['mech'].split()); a['re'] = re.compile(a['rx'], re.I)

# Hand-set fit adjustments with the reason. Positive = known mechanistic link, negative = working against each other.
PAIR = {
 frozenset(['sleep_onset', 'breathing']): (+1, 'slow breathing is aimed at falling asleep faster (12, bridge 4)'),
 frozenset(['rem_cue', 'tlr']):           (+1, 'cues are delivered in REM (05)'),
 frozenset(['mild', 'if_then']):          (+1, 'the plan extends the MILD intention (12, bridge 5)'),
 frozenset(['rc', 'tlr']):                (+1, 'the cue can be paired with the check (12, bridge 7)'),
 frozenset(['attention', 'rem_cue']):     (-2, 'effortful attention is not possible in sleep'),
 frozenset(['bizarre', 'wbtb']):          (-1, 'a game that needs full alertness works against getting back to sleep'),
 frozenset(['rc', 'sleep_onset']):        (-2, 'checking is an alert act; it keeps you awake at sleep onset'),
 frozenset(['ssild', 'breathing']):       (-1, 'two attention tasks compete for the same minutes'),
 frozenset(['recall', 'rem_cue']):        (-2, 'replaying a dream needs you awake'),
}

MIN_MENTIONS = 5   # an atom must appear in at least this many text units

def units():
    for f in CORPUS:
        buf = []
        for line in f.read_text().splitlines() + ['']:
            if line.startswith('|'):
                yield f.name, line
            elif line.strip():
                buf.append(line)
            elif buf:
                yield f.name, ' '.join(buf); buf = []

def pair_fit(a, b):
    x, y = A[a], A[b]
    s = 1.0 if (x['states'] & y['states']) else -2.0
    s += min(2, len(x['mech'] & y['mech']))
    adj = PAIR.get(frozenset([a, b]))
    return s + (adj[0] if adj else 0)

def coherence(t):
    s = sum(pair_fit(a, b) for a, b in itertools.combinations(t, 2))
    common = set.intersection(*(A[k]['mech'] for k in t))
    return s + (2 if common else 0)

def z(xs):
    m, sd = statistics.mean(xs), statistics.pstdev(xs) or 1.0
    return [(x - m) / sd for x in xs]

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--beta', type=float, default=0.7)
    ap.add_argument('--top', type=int, default=12)
    ap.add_argument('--json')
    a = ap.parse_args()

    hit = {k: set() for k in A}; files = {k: set() for k in A}; n = 0
    for i, (fname, text) in enumerate(units()):
        n += 1
        for k, v in A.items():
            if v['re'].search(text): hit[k].add(i); files[k].add(fname)
    cand = []
    for w, x, h in itertools.product(*[[k for k, v in A.items() if v['slot'] == s] for s in ('when', 'what', 'how')]):
        t = (w, x, h)
        pairs = {f'{p}+{q}': len(hit[p] & hit[q]) for p, q in itertools.combinations(t, 2)}
        tri = len(hit[w] & hit[x] & hit[h])
        if min(len(hit[k]) for k in t) < MIN_MENTIONS: continue   # too thinly covered to call "unexplored"
        # Availability = how much the parts already meet, relative to how common each part is on its own.
        # Per pair: log((observed + .5) / (expected + .5)), expected = n_a * n_b / N (negative = rarely meet).
        # A part that is simply rare in the corpus does not look "unavailable"; only a missing meeting of two common parts does.
        lift = sum(math.log((len(hit[p] & hit[q]) + .5) / (len(hit[p]) * len(hit[q]) / n + .5)) for p, q in itertools.combinations(t, 2))
        avail = lift + 2 * math.log1p(tri)
        cand.append(dict(atoms=t, coherence=coherence(t), availability=avail, pairs=pairs, triple_mentions=tri))
    zc, zu = z([c['coherence'] for c in cand]), z([-c['availability'] for c in cand])
    for c, p, q in zip(cand, zc, zu):
        c['zc'], c['zu'] = p, q; c['score'] = (1 - a.beta) * p + a.beta * q
    # Only well-fitting combinations compete (the paper's coherence-first idea): drop the weakest half.
    floor = statistics.median(c['coherence'] for c in cand)
    pool = [c for c in cand if c['coherence'] >= floor]
    rank = sorted(pool, key=lambda c: (-round(c['score'], 6), -c['coherence'], c['atoms']))
    print(f'{n} text units from {len(CORPUS)} files; {len(cand)} candidate triples; {len(pool)} above median coherence (>= {floor:g}); beta={a.beta}')
    for i, c in enumerate(rank[:a.top], 1):
        print(f"{i:2}. {' + '.join(A[k]['name'] for k in c['atoms'])}\n    coh={c['coherence']:g} avail={c['availability']:.2f} score={c['score']:.2f} triple-mentions={c['triple_mentions']} pairs={c['pairs']}")
    top = rank[:a.top]
    print(f"\nmean coherence: selected {statistics.mean(c['coherence'] for c in top):.2f} | all candidates {statistics.mean(c['coherence'] for c in cand):.2f}")
    print(f"mean availability: selected {statistics.mean(c['availability'] for c in top):.2f} | all candidates {statistics.mean(c['availability'] for c in cand):.2f}")
    print('atom mentions (units):', {k: len(v) for k, v in hit.items()})
    if a.json: Path(a.json).write_text(json.dumps(top, indent=1, default=list))

if __name__ == '__main__': main()

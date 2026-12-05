# Lucid Learning Lab — the app

A free, open-source (MIT) coach for learning to lucid dream. It turns the
[research](../research/README.md) and the [protocol](../protocol/core-protocol.md)
into a daily and nightly routine, and does the scheduling for you.

**Private by design.** No accounts, no servers, no analytics, no trackers, no ads.
Everything you enter stays on your device:

- The web version may only load its own files. A Content Security Policy blocks
  every other server.
- The Android app has **no internet permission at all**, so Android itself stops
  it reaching the network. Cloud backup is switched off too.
- Voice guidance uses on-device voices only. There is no speech recognition,
  because browsers send that audio to remote servers.
- To move your data, use **Settings → Export**. It's a file you keep.

## What it does

| You do | The app does |
|---|---|
| Record dreams each morning (typing or voice note); one tap if you remember nothing | Tracks your recall and your "never miss twice" chain, and finds your dreamsigns |
| A 2-minute evening routine, then leave the app open in **Night mode** | Decides whether tonight is a wake-up night and sets the alarm from when you *actually* turned the lights out |
| On wake-up nights: get up when the alarm goes, record any dream, stay awake ~20 min | Runs the wake period, then guides **SSILD** or **MILD** by voice (or chimes) in a dark red screen |
| Answer two morning questions (and how fast you fell back asleep) | Adapts the wake period, compares SSILD and MILD for *you*, and holds back wake-ups if mood or energy dip |
| A few mindful reality checks a day | Gives prompts based on your own dreamsigns |
| A 1-minute check-in each month | Pauses everything and points you to help if practice isn't suiting you |

### The rules it follows

These come from the research. The evidence grades are in the [research notes](../research/README.md).

1. **Dream recall comes first.** Wake-ups start only once you recall about 3 dreams a week.
2. **Wake up 4.5–6 h after falling asleep, at most 2–3 nights a week, never two nights in a row.**
   Nights before a sleep-in day are preferred. The two-nights rule is never broken (Finan et al. 2015).
3. **After the technique, fall back asleep fast.** If you're slow to fall asleep, the wake period gets shorter.
4. **Reality checks are only a support habit.** On their own they don't work.
5. **Sound cues are optional and labelled as experimental.**
6. **Substances: information only.** The app never schedules, recommends or sells anything.
7. **Safety is built in.** A health screen at the start puts some people on a gentle track with no
   night wake-ups. The app watches for nightmares, sleep paralysis and mood dips, and runs a monthly check-in.
8. **Strictness is your choice.** Pick *Gentle*, *Committed* or *Ulysses*. Stricter levels make skipping
   take effort (hold a button, give a reason) and make the alarm ask you to type a phrase or solve a sum.
   There is no shaming, no guilt messages and no lock-in, and a safety skip is always available.

## Install

### Android (recommended: alarms work with the app closed)

Download `lucid-learning-lab.apk` from the `lucid-learning-lab-apk` artifact of
the latest successful [CI run on main](https://github.com/AgletoAI/LucidLearningLab/actions/workflows/ci.yml?query=branch%3Amain)
(you need to be signed in to GitHub). Open it on your phone and allow installing from that source.

Releases: pushing a `v*` tag publishes the APK on the
[Releases](https://github.com/AgletoAI/LucidLearningLab/releases) page automatically.

On first launch, allow notifications. If your phone has battery optimisation
("sleeping apps"), exclude Lucid Learning Lab from it so the alarm fires on time.

### Web / iPhone

Open the web app in Safari, Chrome or Firefox, then choose **Add to Home Screen**.
Once GitHub Pages is enabled for the repository (Settings → Pages → Source: *GitHub Actions*),
the app is published at `https://agletoai.github.io/LucidLearningLab/`. You can also host
the `app/dist` folder on any static host; it makes no server calls.
After the first visit it works offline.

What a browser can't do:

- A browser can't fire alarms while the app is closed, and adding a push server would break the
  privacy rule. So on wake-up nights, **leave Night mode open and the phone plugged in**. Night mode
  keeps the screen on (black and dim) and sounds the alarm itself.
- **iPhone:** iOS stops web audio when the screen locks, and screen wake lock only works from
  iOS 18.4. Set your phone's screen to stay on, and also set a backup alarm in the Clock app
  (Night mode tells you the time).

## Develop

Requires Node 22.

```bash
cd app
npm install
npm run dev        # local dev server
npm test           # rules-engine and alarm-planner tests
npm run build      # typecheck + production build into dist/
```

Android (needs JDK 21 and the Android SDK):

```bash
npm run android:sync          # build the web app and copy it into android/
cd android && ./gradlew assembleDebug
```

CI ([`.github/workflows/ci.yml`](../.github/workflows/ci.yml)) runs the tests, builds the APK,
**fails if the APK requests the internet permission**, and launches it on an emulator.

### Layout

| Path | What |
|---|---|
| `src/engine/protocol.ts` | The rules engine: phases, night planning, throttling, safety, technique experiment. Pure functions with tests. |
| `src/engine/time.ts` | Date and clock helpers. |
| `src/platform/notify.ts` | Reminder and alarm planner (pure, tested), plus native scheduling. |
| `src/screens/Night.tsx` | Night mode: evening → sleeping → alarm → capture → wake → technique → morning. Survives reloads. |
| `src/content/` | Guided scripts and lessons, each lesson with its evidence label. |
| `src/audio/` | Synthesised tones (no audio files) and on-device speech. |
| `src/db.ts`, `src/store.ts` | IndexedDB storage, export and import. |
| `android/` | Capacitor Android project: exact alarms, keep-awake plugin, no network permission. |

Every rule in the engine points to a file in `research/`. Changing a rule? Update the
research note and its evidence grade first (see [`CLAUDE.md`](../CLAUDE.md)).

## Not medical advice

If your sleep, mood or sense of reality suffers, stop and talk to a professional.

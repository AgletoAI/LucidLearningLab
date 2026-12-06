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
- To move or back up your data, use **Settings → Back up**. It's a file you keep (voice notes
  included); on phones it opens the share sheet so you choose where it goes. The app reminds you
  once a month. Restoring is all-or-nothing: a file the app cannot use changes nothing.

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
3. **After the technique, let sleep come soon, without racing it.** Falling back asleep quickly goes with success, but trying hard to fall asleep can slow it down. If you're slow to fall asleep, the wake period gets shorter, and a slow-breathing aid is one tap away.
4. **Reality checks are only a support habit.** On their own they don't work. The daytime
   prompts stop while practice is paused, and are left out for people who report frequent
   feelings of unreality or a psychosis-spectrum history (unless they choose the full protocol).
5. **Sound cues are optional and labelled as experimental.** At bedtime you practise 8 quick reality checks (nose pinch, "how did I get here?"), each started by the cue sound. The same sound then plays softly while you sleep, and a morning check-in turns it down if it woke you.
   **Dream seed (optional):** on a wake-up night you can pick a theme to expect. A soft prompt (an on-device voice, or your own recording) repeats it at 3, 6, 10 and 15 minutes after you go back to bed, then stays silent so it can't keep you awake. The morning asks whether it showed up, and Progress keeps the tally. Grade C at best, and untested for lucidity: the app shows you your own numbers instead of promising anything. **Slow breathing:** if you can't get back to sleep, one tap starts a dark, eyes-closed breathing pacer. **Lucid plan:** one optional line ("when I realise I'm dreaming I will first…") that ends the MILD script. Details and grades: [research/12](../research/12-cross-field-bridges.md).
   **From the community, labelled as such:** a quick "are you really awake?" nose-pinch check when you wake (false awakenings are common), a short open-awareness minute before the bedtime sound training, a setting for people who don't picture things (MILD then uses words and feelings), starter dream themes for new users, first-move ideas for your lucid plan, and a "quiet stretch" card after about four weeks of steady practice without a lucid moment (a recharge week, a switch of technique, or carry on). Details and grades: [research/13](../research/13-community-and-anecdotal.md).
6. **Substances: information only.** The app never schedules, recommends or sells anything.
7. **Safety is built in.** A health screen at the start puts some people on a gentle track with no
   night wake-ups. The app watches for nightmares, sleep paralysis and mood dips, and runs a monthly check-in.
8. **Strictness is your choice.** It starts on *Gentle*; pick *Committed* or *Ulysses* if you want them. Stricter levels make skipping
   take effort (hold a button, or tap "Can't hold?" and wait out a countdown you can cancel; give a reason) and make the alarm ask you to type a phrase or solve a sum.
   There is no shaming, no guilt messages and no lock-in, and a safety skip is always available.

## Install

### Android (recommended: the alarm rings like a clock app, even with the app closed)

**[Download the latest APK](https://github.com/AgletoAI/LucidLearningLab/raw/main/downloads/lucid-learning-lab.apk)**
and open it on your phone. Android asks you to allow installing from your browser the first time.

When you first open the app, allow notifications. **Settings → Notifications** shows three
checks (notifications, exact alarms, battery optimisation) with a button to fix each one, and
the Today screen warns you before a wake-up night if one of them would stop the alarm.

The current APK lives in [`downloads/`](../downloads/README.md) on the main branch. CI can also
publish it on the [Releases](https://github.com/AgletoAI/LucidLearningLab/releases) page once the
repository has the signing secrets. Install a new APK over the old one; your data stays on the phone.

### Web / iPhone

Open the web app in Safari, Chrome or Firefox, then choose **Add to Home Screen**.
Once GitHub Pages is enabled for the repository (Settings → Pages → Source: *GitHub Actions*),
the app is published at `https://agletoai.github.io/LucidLearningLab/`. You can also host
the `app/dist` folder on any static host; it makes no server calls.
After the first visit it works offline. When a newer version has been published, Today shows a note with a Reload button. The app never reloads by itself.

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

### Releases and signing

- The version lives in `app/package.json`. Bump it on main and CI publishes release
  `v<version>` with the signed APK. It also sets Android's `versionCode`, so updates install over old versions.
- Android only installs an update if it's signed with **the same key** as the installed app.
  Releases are signed with a key stored in four repository secrets (`LLL_KEYSTORE_BASE64`,
  `LLL_KEYSTORE_PASSWORD`, `LLL_KEY_ALIAS`, `LLL_KEY_PASSWORD`). The key is never in the repo.
  If the secrets are missing, CI still builds and tests a debug APK and skips publishing the release, with a warning. (A pushed `v*` tag with no secrets fails, because that is an explicit request.)
- Pull requests build a debug APK only.

### Layout

| Path | What |
|---|---|
| `src/engine/protocol.ts` | The rules engine: phases, night planning, throttling, safety, technique experiment. Pure functions with tests. |
| `src/engine/time.ts` | Date and clock helpers. |
| `src/platform/notify.ts` | Reminder and alarm planner (pure, tested), plus native scheduling. |
| `src/screens/Night.tsx` | Night mode: evening → sleeping → alarm → capture → wake → technique → morning. Survives reloads. |
| `src/content/` | Guided scripts and lessons, each lesson with its evidence label. |
| `src/audio/` | Synthesised tones (no audio files) and on-device speech. |
| `src/ui/` | Shared pieces: cards, buttons (including hold-to-confirm), the voice recorder, and the icon set (`icons.tsx`). Look and rules: [`product/design-system.md`](../product/design-system.md). |
| `src/db.ts`, `src/store.ts` | IndexedDB storage, export and import. |
| `src/platform/backup.ts`, `reliability.ts` | Backup files and storage persistence; Android alarm health checks. |
| `android/` | Capacitor Android project: a wake-up alarm that uses `setAlarmClock()` and rings until opened (survives reboots), keep-awake and alarm-reliability plugins, no network permission. |

Every rule in the engine points to a file in `research/`. Changing a rule? Update the
research note and its evidence grade first (see [`CLAUDE.md`](../CLAUDE.md)).

## Not medical advice

If your sleep, mood or sense of reality suffers, stop and talk to a professional.

# 11 — App Platform Constraints

Requirements from the project owner: **free, open source, no trackers, no
data hosted outside the user's device.** This file records the technical
research behind the platform choices.

## Decision

- **Core:** a local-first Progressive Web App (TypeScript + Preact + Vite).
  Runs offline; data lives in the browser's IndexedDB on the device; no
  network requests at all after install. A Content-Security-Policy blocks
  outbound connections (`connect-src 'self'`).
- **Android:** the same web app wrapped with Capacitor, adding native exact
  alarms and notifications (needed for reliable WBTB alarms and reminders when
  the app is closed). Built by CI; installable APK; F-Droid-friendly (no Google
  services).
- **iOS:** use the PWA ("Add to Home Screen"). Native iOS distribution needs a
  paid Apple developer account; out of scope for now.

## Constraints found

| Area | Finding | Design response |
|------|---------|-----------------|
| Screen Wake Lock | Supported in all major browsers since 2025; works in iOS home-screen apps only from iOS 18.4; released when the page is hidden | Night mode requests the lock, re-acquires it on `visibilitychange`, and tells the user to keep the app open and the phone charging |
| Background audio (iOS PWA) | Audio stops when a standalone web app leaves the foreground or the screen locks | Night mode keeps the screen on (black, minimal brightness). iOS users are told to set a backup system alarm |
| Background audio (Android Chrome) | Reports suggest Web Audio continues with the screen off, but evidence is thin | Android users get the native wrapper's exact alarms |
| Exact alarms (Android 12+/14) | `SCHEDULE_EXACT_ALARM` is denied by default for new installs on Android 14; `USE_EXACT_ALARM` is granted at install but reserved for alarm-clock/calendar apps; Doze can delay non-exact alarms | WBTB is an alarm-clock function, so the wrapper declares `USE_EXACT_ALARM` and falls back gracefully |
| Text-to-speech | `speechSynthesis` voices carry a `localService` flag; some browsers expose cloud voices that send text over the network; Android Chrome's voice list is unreliable | Guided scripts use **local voices only**. The voice list loads a moment after the page opens, so the guide waits for it (up to 1.5 s) before deciding there is none. If none are flagged local, SSILD plays a distinct tone per sense (rising pair = sight, bell = sound, low note = body) and the intro says so before lying down; MILD shows its text with a chime per step |
| Speech recognition | Chrome's Web Speech recognition streams audio to Google servers | **Not used.** Voice notes are recorded and stored locally, never transcribed |
| MediaRecorder | iOS 14.3+ (MP4/AAC); iOS 18.4+ adds WebM; an iOS 26.1 bug truncated MP4 recordings to ~20–30 s | Feature-detect MIME types; check the recorded duration; always offer text capture too |
| Network isolation (Android) | Capacitor serves the bundled files from `https://localhost` through a request interceptor, so no socket is needed. **Verified in CI**: an API 34 emulator launches the APK without the INTERNET permission, and Capacitor logs local requests only | The manifest removes `INTERNET`, and CI fails if the APK ever requests it. Cloud backup is off |
| Screen on (Android app) | WebView support for the Screen Wake Lock API is unconfirmed (see the open questions) | A small native plugin sets `FLAG_KEEP_SCREEN_ON` during Night mode |
| Offline (web) | Service workers must match cached assets despite `Vary` headers on the server's responses (found in testing) | Precache all built files; match with `ignoreVary` |
| Doze and battery optimisation (Android) | Doze defers ordinary alarms; `setExactAndAllowWhileIdle()` fires during Doze "as long as other battery-saving measures aren't in effect"; for `setAlarmClock()` "the system exits Doze shortly before those alarms fire". Apps can check their exemption with `isIgnoringBatteryOptimizations()`. Some manufacturers add their own background restrictions (dontkillmyapp.com; not checked per device) (Android Developers: *Schedule alarms*; *Optimize for Doze and App Standby*) | Each wake-up is registered with `setAlarmClock()` (status-bar alarm icon). When it fires, the app posts an alarm-category notification on the alarm audio stream that **keeps ringing** (`FLAG_INSISTENT`) until opened, timing out after 10 min, with repeats at +3 and +6 min. Opening it lands on Night mode's alarm screen, which keeps any dismissal challenge the user chose and silences the notification only while it is actually on screen. No full-screen intent: Android could launch the app unseen behind the lock screen. Alarms are re-registered after a reboot. Plain notification alarms remain as a fallback if `setAlarmClock()` is refused. Settings and the Today screen check notifications, exact-alarm access and battery optimisation, and open the right system screen to fix each one |
| Data loss (web) | Safari's 7-day cap on script-writable storage (IndexedDB, Cache) applies to websites; Home Screen web apps are described as exempt, yet developers still report losses. WebKit grants `navigator.storage.persist()` by heuristics, including Home Screen installation (🔍 WebKit 2023 blog, MDN) | Request persistent storage at start-up; show whether it was granted; remind users to **export a backup** regularly, because the data exists nowhere else |

## Shipping our own guide voice (looked at Dec 2026, not built)
Why: relying on voices already on the device is fragile. The user's report plus a forum thread
(🔍 below) suggest the Android WebView's `speechSynthesis` may return no voices at all, so the APK
may have been tone-only on many phones whatever the voice list timing.

| Option | What was found | Fit |
|---|---|---|
| **Pre-rendered clips** of the fixed guide lines, generated once on a computer and shipped as small audio files | Needs no engine on the phone; same voice everywhere; works offline; compresses well because the lines are short. Cannot voice text the user types (dreamsigns, seeds) | Best first step. Fallback for typed text: the user's own recorded voice (already built), device voice, or text |
| **Kokoro-82M** as the generator (or as an on-device engine) | Model card lists Apache-2.0 (🔍); the ONNX build runs in a browser via kokoro-js; quantised versions are reported from about 86 MB, the full-precision one over 300 MB (🔍). Too heavy to ship inside the app for a few dozen lines, fine as a build-time generator | Good generator licence-wise. Voice quality judged by ear: not yet done |
| **Piper** | The original repo (MIT) was archived Oct 2025; development moved to a GPL-3 fork (🔍). Voices carry their own licences, one per voice | Usable as a generator if a voice's licence allows it; do not ship the engine |
| **eSpeak NG** | GPL-3.0-or-later; very small; robotic (🔍) | Rejected: licence and sound |
| **Native Android TTS** through a Capacitor plugin (Android 11+ needs a `<queries>` entry for the TTS service) | Uses the phone's own engine (most phones ship one) and avoids the WebView problem; plugin issue trackers show empty-voice reports (🔍) | Worth adding as the Android fallback; needs a real phone to verify |

Not done: no voice has been generated or listened to. The one attempt to run a downloaded model
here was blocked by the session's safety check, so nothing was synthesised.

## Content sources for guided techniques

- **MILD** (LaBerge, Lucidity Institute): after waking from a dream, recall
  it, then set the prospective-memory intention "Next time I'm dreaming, I will
  remember I'm dreaming", visualise becoming lucid in the remembered dream,
  repeat until asleep. Wording varies across sources; ours follows the ILDIS
  description.
- **SSILD** (Gary Zhang, 2013; tested in ILDIS 2020): after ~5 h of sleep, cycle
  attention through sight → sound → touch. ~4–6 quick cycles, then ~3–4 slow
  cycles (~30 s+ per sense), then sleep normally; drifting off mid-cycle is
  fine. Exact counts vary between sources.

## Topics with no academic evidence found

- **Lucid dream stabilisation** (spinning, hand-rubbing, looking at hands,
  verbal commands): only practitioner sources and unverified surveys. Taught
  as optional tips, marked Grade D.
- **Sleep paralysis coping** (move a finger or toe, slow breathing, remind
  yourself it is harmless and brief): expert advice, no controlled trials found
  (a 2022 systematic review by Denis et al. exists but was not read). Taught
  as psychoeducation, marked Grade C/D.

## Capacitor and the Android target (checked Dec 2026)

Sources: the official upgrade guides for Capacitor 8 and 9 (capacitorjs.com/docs/updating,
read in full) and the npm release dates. Grade: primary documentation.

| | Capacitor 7 (now) | Capacitor 8 | Capacitor 9 |
|---|---|---|---|
| Latest release seen | 7.6.11 (2026-11-25) | 8.6.3 (first 8.0.0 on 2025-12-08) | 9.1.0 (9.0.0 on 2026-11-30) |
| Node needed | 20 or newer (from the CLI's package data) | 22 or newer | 24 or newer |
| Android minSdk / compile / target | 23 / 35 / 35 | 24 / 36 / 36 | 26 / 37 / 37 |
| Edge-to-edge | Our opt-out attribute works while the app targets SDK 35 | `adjustMarginsForEdgeToEdge` removed; the System Bars plugin and CSS `env()` insets replace it | Template enables edge-to-edge itself; System Bars default changed to `native` |

**Decision (v0.8.0): stay on Capacitor 7.** It is still getting releases, so nothing
forces the move. Moving to 8 would raise the lowest supported Android from 6.0 to 7.0, remove
the edge-to-edge opt-out (so the layout must be rebuilt on insets, and could be checked
only on an emulator, not a phone), and change the Android build tooling. Capacitor 9 needs
Node 24 in CI and Android 8 or newer. None of that is worth it before there is a real-device
check. The guides do not say how long Capacitor 7 or 8 will keep getting fixes.

**Move to 8 when** any of these happens: Capacitor 7 stops getting releases; Android stops
installing or running apps that target SDK 35; or a real-device check of the new layout is
available. `npx cap migrate` automates part of it. The existing `env(safe-area-inset-*)`
padding in the nav and toast already follows the pattern Capacitor 8 expects.

## Existing open-source apps

- **Midnight** (GPL-3.0, F-Droid): a simple dream journal. No induction
  protocol. Our app differs by being protocol-driven (scheduling, adaptive
  rules, guided techniques, safety throttling).

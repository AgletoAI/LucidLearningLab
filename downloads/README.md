# Downloads

`lucid-learning-lab.apk` is the current Android app, built from this branch's
`app/` folder and signed with the project's release key.

| | |
|---|---|
| Version | 0.4.0 (versionCode 400) |
| File SHA-256 | `4413a2e6daca9fcaf1df0f1f1680371cb7ee643c0dbd9605fa52970cfab43211` |
| Signing certificate SHA-256 | `a67e5646809724abd5101dd6a1c207de55948f187e3279e4d11370393468157f` |
| Permissions | No internet permission. Notifications, exact alarms, restore alarms after a restart, vibrate, keep the screen awake, microphone (voice notes, recorded on the device). |

To check a download on a computer with the Android build tools:

```bash
sha256sum lucid-learning-lab.apk
```

```bash
apksigner verify --print-certs lucid-learning-lab.apk
```

Every future version is signed with the same certificate, so Android installs
it over the old one and keeps your data. v0.1.0 used a different key: export a
backup in that version, uninstall it, install this file, then import.

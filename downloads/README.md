# Downloads

`lucid-learning-lab.apk` is the current Android app, built from this branch's
`app/` folder and signed with the project's release key.

| | |
|---|---|
| Version | 0.5.0 (versionCode 500) |
| File SHA-256 | `7fe812b21bd8b8be25a35cad5fe0023295d9eb7c12822d16f61c5c665990d7b0` |
| Signing certificate SHA-256 | `a67e5646809724abd5101dd6a1c207de55948f187e3279e4d11370393468157f` |
| Permissions | No internet permission. Notifications, exact alarms, restore alarms after a restart, vibrate, keep the screen awake, microphone (voice notes and your own sleep prompt, recorded on the device). |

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

# Play Store release package

Everything needed for the first Play submission.

| Item | Location |
|---|---|
| Signed AAB | `artifacts/devgauge-1.0.0-arm64.aab` |
| AAB checksum | `artifacts/devgauge-1.0.0-arm64.aab.sha256` |
| AAB SHA-256 | `068157120686830326dbcc3c1b8d4ceb1b31d81aef63506d29816bc2155e24f1` |
| Upload key | `.release/` (private, ignored by Git — back it up) |
| Listing copy | `docs/store/play-listing.md` |
| Data Safety answers | `docs/store/data-safety.md` |
| Content rating | `docs/store/content-rating.md` |
| Console checklist | `docs/store/play-console-checklist.md` |
| Icon 512×512 | `assets/store/icon-512.png` |
| Feature graphic 1024×500 | `assets/store/feature-graphic.png` |
| Phone screenshots 1080×1920 | `assets/store/screenshots/` |
| Hosted privacy policy | `landing/privacy.html` → `/privacy` |
| Hosted terms | `landing/terms.html` → `/terms` |

## Build again

```sh
npm ci
npm run check
npm run format:check
npm run android:release-aab
```

Verify the AAB:

```sh
bundletool validate --bundle=artifacts/devgauge-1.0.0-arm64.aab
bundletool dump manifest --bundle=artifacts/devgauge-1.0.0-arm64.aab
jarsigner -verify artifacts/devgauge-1.0.0-arm64.aab
```

## Before upload

- Deploy `landing/` so `https://devgauge.devshub.xyz/privacy` and `/terms`
  resolve.
- Fill the owner contact email in Play Console (not stored in this repo).
- Back up `.release/` (keystore + `signing.json`).
- Keep versionCode 1 for the first upload; increment it for every later upload.

# Play Console release checklist

## 0. Before uploading

- [ ] `npm ci && npm run check && npm run format:check`
- [ ] `npm run android:release-aab`
- [ ] Verify `artifacts/devgauge-1.0.0-arm64.aab` and its `.sha256`
- [ ] Confirm `versionName` / `versionCode` in `app.config.ts` (1.0.0 / 1 for the
      first upload; bump the code for every later upload)
- [ ] Back up `.release/` (upload keystore + `signing.json`) somewhere private
- [ ] Confirm `google-services.json` has the `app.devgauge` client
- [ ] Check the pre-launch report after the first upload

## 1. Create the app

1. Play Console → **Create app**.
2. Name: `DevGauge – AI Usage Tracker`; language: English (US); type: App; free.
3. Accept the developer program policies and US export declaration.

## 2. Store settings

- Category: **Tools** (alternate: Productivity)
- Contact email: the Play Console account email
- Website: `https://devgauge.devshub.xyz/`
- Privacy policy: `https://devgauge.devshub.xyz/privacy`
- Terms: `https://devgauge.devshub.xyz/terms`
- External marketing: optional

## 3. App content

- **Privacy policy:** paste the hosted URL above. The landing privacy page must be
  deployed before submission.
- **App access:** “No DevGauge account is required. Provider connections require
  the reviewer's own Claude/Codex/GitHub/Command Code/OpenCode/Antigravity
  account. The app is fully navigable without connecting a provider.”
- **Ads:** No ads.
- **Content rating:** complete using `docs/store/content-rating.md`.
- **Target audience:** 18+; not designed for children.
- **News app:** No.
- **Data safety:** use `docs/store/data-safety.md`.
- **Government / financial / health:** No to each.

## 4. Store listing

- [ ] Title, short description and full description from
      `docs/store/play-listing.md`
- [ ] App icon 512×512: `assets/store/icon-512.png`
- [ ] Feature graphic 1024×500: `assets/store/feature-graphic.png`
- [ ] 2–8 phone screenshots 1080×1920: `assets/store/screenshots/`
- [ ] Tablet screenshots (recommended): capture on a tablet or large-window
      emulator before promoting to production

## 5. Upload and testing track

1. **Play App Signing:** use the existing upload key in `.release/`; enroll when
   prompted. Never regenerate or lose it.
2. Create an **internal testing** release first, upload the AAB, add yourself,
   install from the opt-in link and smoke-test sign-in, refresh, alerts and
   analytics.
3. Create a **closed testing** release with the same AAB.
4. Add at least **12 testers** by email (recruit 15–20 to cover drop-off).
5. Make sure they accept the opt-in link and keep it for **14 continuous days**.

> Personal developer accounts created after 13 November 2023 need a closed test
> with 12 testers opted in continuously for 14 days before production access is
> granted. Testers must remain opted in; removing one resets the count for that
> tester.

## 6. Apply for production

- [ ] At least 12 testers show 14 consecutive days in Play Console
- [ ] Answer the production-access questions (testing summary, feedback handled,
      app readiness)
- [ ] Resolve anything from the pre-launch report
- [ ] Create the production release with the same or a newer `versionCode`
- [ ] Review the release summary, then start the rollout

## 7. After release

- Watch Android vitals, Firebase Analytics and Play reviews.
- Keep the `.release/` key and signing password backed up.
- Keep at least one closed-test track for future beta builds.

# Release readiness

Reviewed 2026-10-01. The performance/alerts/reset goal is in progress. Earlier claims that the app makes no provider requests are obsolete.

## Runtime behavior

| Provider | Mounted transport | Remaining release evidence |
|---|---|---|
| Claude / Codex | First-party WebView session usage capture | Signed-in Android/account matrix, provider policy/cookie review |
| GitHub Copilot | First-party WebView session usage capture | Signed-in matrix and minimum permission review; separate OAuth adapter gates remain |
| Command Code / OpenCode Go | First-party WebView session capture | Vendor contract/policy review; experimental partner API remains gated |
| Antigravity (`gemini-cli` storage ID) | Account-bound Google OAuth quota transport | Signed-in warm/cold quota and account-level contract validation |

`src/providers/registry.ts` exposes the mounted transport modes separately from legacy adapter capabilities. Adapter `liveUsage: false` does not disable the already mounted WebView/OAuth paths. Earned-reset UI was removed at the owner’s request; no direct earned-reset transport is enabled. [Verified reset contracts](../plans/devgauge-performance-alerts-resets/RESET-CONTRACTS.md) explain the gap.

## Implemented safeguards

- Encrypted SQLCipher storage and SecureStore vault; forward migrations and atomic snapshot/connection writes.
- Shared bounded refresh coordination with deadlines, persisted cooldowns and changed-connection guards.
- Explicit unit normalization and reset instants; unknown amounts/reset times stay unknown.
- Persisted notification rules, native operation journal, contextual permission requests, owned schedule reconciliation and allowlisted taps.
- Provider disconnect invalidates late writes before cleanup. Delete-all cancels owned reminders before deleting data/key; failure can be retried.
- Global WebView cookies are preserved to avoid signing out unrelated accounts. Provider-specific cookie deletion is unproved; the UI discloses remaining browser sign-in. Remote revocation is not universally supported.

## Verification and open work

Current aggregate checks and artifact evidence live in [EXECUTION-LOG.md](../plans/devgauge-performance-alerts-resets/EXECUTION-LOG.md) and [BASELINE.md](../plans/devgauge-performance-alerts-resets/BASELINE.md). Unit tests do not prove real account reset consumption, OS notification delivery or physical-device accessibility.

Required before production: owner-approved package/callback/legal/store configuration; provider feasibility and policy evidence; live account transport trials; final release artifacts and native startup/storage/notification tests; physical phone/TalkBack QA; complete privacy/Data Safety and beta review. A production AAB cannot be labeled final before the application ID is supplied.

Dependency review currently reports 14 moderate, zero high/critical production findings in transitive Expo tooling/router dependencies. Expo dependency compatibility and Doctor passed. Audit-proposed SDK downgrades have not been applied; advisory dispositions and final recheck remain open.

**Production: NO-GO.** Internal APKs are verification artifacts, not a completed release or proof that every provider contract is approved.

## 2026-12-03 signed-in trials (Pixel 6a, Android 16, arm64 debug client)

Live captures were taken from the in-app session WebViews with real accounts. The
values below are the provider's own response/DOM, not fixtures.

| Provider | Captured live | Result |
|---|---|---|
| Claude | `/api/organizations/…/usage` | 5-hour 0%, weekly 20%, weekly reset 2026-12-07T20:00Z. Matches the provider JSON. |
| Codex | `/backend-api/wham/usage` | 5-hour 23% used, weekly 17% used (77%/83% left), monthly credits 0/200, reset 2027-01-01. |
| Command Code | Studio usage page text | 5-hour 1%, weekly 2%, monthly 24%, resets in 2h 30m / 2d / Dec 13. |
| GitHub Copilot | Copilot features page text | Included usage 0/200 AI credits ("No usage yet"). |
| OpenCode Go | — | **Not tested**: no account available in this workspace. Ships as visibly experimental. |
| Antigravity | Cloud Code Assist quota | Connected through Google OAuth; Gemini pool returned one 5-hour window at 0% with a weekly reset. Owner should compare this single window against the Antigravity app, since the legacy endpoint only reports that bucket. |

Defects found and fixed by these trials:

- Command Code's model breakdown (`<0.1%` share) overwrote the real 24%
  monthly limit. Quota values must now sit within 12 lines of their heading and
  analytics headings stop the section (`usage-text.ts`).
- Codex's current payload reports the monthly allowance as
  `spend_control.individual_limit`; it was unmapped, so monthly credits were
  missing. Now mapped and verified (0/200 credits).
- Command Code and OpenCode Go only allowed their own host, which silently
  blocked GitHub/Google/Discord/Apple sign-in. Codex now also allows Microsoft
  accounts.
- The hidden refresh WebView needed more than 12 s for a cold page load on the
  Pixel 6a, so the first refresh attempt timed out. Raised to 20 s with a 30 s
  engine deadline.
- A 0% window (Claude reports `resets_at: null`) was treated as "waiting for a
  missing reset", delaying every Claude refresh by a full page cycle. Unused
  windows no longer wait.

Background refresh is now implemented and verified: the new
`DevGaugeSession` Expo module under `modules/devgauge-session/android` runs an
off-screen WebView with document-start bridge injection, the app's persisted
cookies, host allowlisting, and a detached-layout text fallback. Forcing the
WorkManager job (`adb shell cmd jobscheduler run -f app.devgauge.development 0`)
with the app in the background refreshed Claude, Codex, Command Code and GitHub
Copilot and finished the task successfully. The internal
Settings → Diagnostics → Background capture screen runs the same native path
without waiting six hours.

The generated release manifest now blocks the template's unused
`SYSTEM_ALERT_WINDOW` and legacy external-storage permissions
(`android.blockedPermissions`). The signed AAB was validated with bundletool:
`app.devgauge`, version 1.0.0 (code 2), minSdk 24, targetSdk 36, arm64-v8a and x86_64,
`jarsigner` verified, and every native library is 16 KB aligned. The Antigravity
client id is inlined in the production JS bundle.

Still open for production: Play Console upload, store listing, Data Safety, and
TalkBack/physical QA remain outstanding. OpenCode Go remains unverified by
design until an account is available.

## 2026-12-04 Play submission package

Fresh signed AAB built from the release tree
(`artifacts/devgauge-1.0.0.aab`, SHA-256
`28602eaf446da9b42856094717168f828ceb8ad88ce88ca993b5287dc50221a5`) and verified
with bundletool, jarsigner and 16 KB ELF alignment: `app.devgauge`, version 1.0.0
(code 2), minSdk 24, targetSdk 36, arm64-v8a and x86_64, production Firebase client,
no advertising-ID/ads-services permissions. Listing copy, Data Safety and content
rating answers, and the console checklist are in `docs/store/`. Play icon, feature
graphic and six 1080×1920 sample-data screenshots are in `assets/store/`. Public
privacy and terms pages are in `landing/`.

Owner actions still required: deploy `landing/` so `/privacy` and `/terms` resolve,
enter the Play Console contact email, upload the AAB, and run the closed test with
12 testers for 14 continuous days.

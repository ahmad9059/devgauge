# Play Data Safety answers

Recommended answers for the December 2026 build. Re-check whenever a dependency
or network flow changes.

## Collection and sharing

- **Does the app collect or share required user data types?** Yes
- **Is all collected data encrypted in transit?** Yes (HTTPS)
- **Can users request that their data be deleted?** Yes
  - Deletion request URL: `https://github.com/ahmad9059/devgauge/issues`
  - In-app: Settings → Data → Delete all local data (device data)
  - Analytics can be disabled in Settings → Privacy & Security

## Data types

| Category | Type | Collected | Shared | Purpose | Optional |
|---|---|---|---|---|---|
| App activity | App interactions (screens, provider connect/refresh outcomes, reminder configuration) | Yes | Yes — Google Firebase | Analytics | Yes, in-app toggle |
| App info and performance | Other app performance data (app version, device model, OS version) | Yes | Yes — Google Firebase | Analytics | Yes, in-app toggle |
| Device or other IDs | Device or other IDs (Firebase app-instance id) | Yes | Yes — Google Firebase | Analytics | Yes, in-app toggle |

Not collected: name, email, address, phone, precise location, health, messages,
photos, files, contacts, calendar, financial info, web browsing history, or
advertising ID. The advertising ID permission is blocked in the manifest.

## Why these answers

- Firebase Analytics is used only when the in-app toggle is on. It receives an
  app-instance identifier, app version, device model and OS version, plus the
  custom events listed above.
- Provider usage amounts, account identifiers, page content, tokens, cookies and
  API keys never leave the device through analytics.
- Provider authentication and usage requests go directly from the device to the
  provider the user chooses. Those providers' policies govern that data.

## Declarations

- **Ads:** No ads
- **App access:** No DevGauge account required. Provider connections require the
  user's own provider account; reviewers can navigate the entire app without one.
- **Target audience:** 18+ (developer tool)
- **Content rating:** Everyone / PEGI 3 (no objectionable content)
- **Government app:** No
- **Financial features:** No
- **Health:** No
- **News:** No

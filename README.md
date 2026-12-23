# Seasonly

Find your colour season in two minutes and get a palette to shop with. No account, no paywall, no photo upload.

> `[source: AIN-x]` tags point to the team's internal research and decision log: AIN-1 recommendation, AIN-2 idea briefs, AIN-3 validation method, AIN-5 monetization, AIN-7 decision log. Public evidence is linked inline.

## 1. North Star

**Give anyone an honest colour season they'd be proud to share.**

**North Star metric: weekly shared results**, the number of results shared per week (`share_sheet_opened` with a result, deduped per user per day). Its quality driver is **share rate** = share complete ÷ `result_view` (§6). Because of the share-rate caveat, we report it alongside weekly `referral_open`. A share is where the user gets value (an identity label they're proud of, like "I'm a Deep Winter") and where growth comes from (friends install the app to compare), so one number tracks both. `[source: AIN-1, AIN-7 D1]`

## 2. The problem, and who has it (niche)

**The pain:** people buy clothes and makeup in colours that wash them out, and they can't say why. A human colour analysis answers that, but it costs [about $500](https://thenightly.com.au/lifestyle/fashion/the-new-york-times-are-you-a-spring-or-a-winter-it-could-cost-you-500-to-find-out-c-14236133) (NYT). The cheap alternatives are selfie apps, and their own reviews describe inconsistent results, forced reviews or forced sharing before you can see the result, and surprise weekly billing (see §4).

**The niche (v1):** women aged about 16–35 who follow fashion, beauty or "colour season" content on TikTok and Pinterest. `[source: AIN-2 brief #1, AIN-3 §6A]` The age band is an estimate and v1 will validate it.

**The job to be done:** "Tell me which colours suit me without paying hundreds for an analyst, and give me a palette I can use while shopping."

**The positioning, refined from the evidence:** the competitor reviews show the market's real complaints are trust failures (inconsistent results, dark patterns, billing), not a lack of AI. So Seasonly is positioned as **the honest colour season**: deterministic (the same answers always give the same season), free, with no sign-up, no photo, and sharing that's never forced. This refinement is recorded in the AIN-7 decision log.

**What we don't target in v1:** professional stylists, makeup-shade matching, and AI photo analysis. Photo analysis is cut until there's budget and evidence for it. `[source: AIN-1, AIN-5]`

## 3. Why it's valuable (evidence)

| Signal                                                                                                                                                                                                                                                                                                     | What it shows                                                                                                                             | Source                             |
| ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------- |
| Seasonal colour analysis is a lasting TikTok trend ([Sportskeeda](https://sportskeeda.com/lifestyle/what-seasonal-color-analysis-everything-latest-tiktok-trend-explored), [Axios, Aug 2024](https://www.axios.com/local/charlotte/2024/08/20/color-analysis-tiktok-charlotte-beauty-consultation-season)) | Demand exists, and the result is shareable by nature                                                                                      | `[source: AIN-2]`                  |
| A human analysis costs about $500 ([NYT via The Nightly](https://thenightly.com.au/lifestyle/fashion/the-new-york-times-are-you-a-spring-or-a-winter-it-could-cost-you-500-to-find-out-c-14236133))                                                                                                        | There's a big gap between free generic quizzes and paid analysts                                                                          | `[source: AIN-2]`                  |
| A vendor case study reports one colour-analysis app at 70K downloads and 58M TikTok views in 5 months ([Shortimize](https://www.shortimize.com/blog/color-analysis-ai-how-a-tiktok-trend-turned-into-a-40k-monthly-cash-cow))                                                                              | The category can grow through short-form content. **Caveat:** the vendor sells TikTok analytics, so it has a reason to flatter the result | `[source: AIN-2]`                  |
| New apps keep launching (Palette, TrueHue, HueCheck, Season Palette, True Colors)                                                                                                                                                                                                                          | Ongoing demand, and also a crowded field                                                                                                  | `[source: AIN-2]`                  |
| The result is an identity label, the app needs no native code, and it ranked first of five ideas on the validation rubric                                                                                                                                                                                  | It has a built-in shareable artifact and is cheap to build                                                                                | `[source: AIN-3 rubric, AIN-7 D1]` |
| v1 QA passed end to end in Expo Go                                                                                                                                                                                                                                                                         | The core loop works                                                                                                                       | AIN-13 QA                          |

**Not validated yet:** we have no Google Trends or search-interest data. The desk research (the trend slope, and tagging 100 competitor 1–3★ reviews) hasn't run. `TODO(evidence)`

**Known risks** `[source: AIN-1]`:

- Colour analysis peaked on TikTok in 2023–24, and the category is crowded.
- Expected invite virality is modest: K ≈ 0.06–0.1 at MVP, rising to about 0.15–0.3 with friend-compare. K > 1 is not realistic, so growth has to come mainly from short-form content, with the share card fuelling it.

## 4. Market and competitors

| Alternative                         | What users complain about (1–3★ reviews)                                                                                                                                                                                                                                      | How Seasonly differs                                                                                   |
| ----------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| **My Best Colors**                  | The same photo gives different results, and it "struggles for those who fall between shades" ([reviews](https://justuseapp.com/en/app/1459421275/my-best-colors/reviews))                                                                                                     | A deterministic quiz: the same answers always give the same season, and there's no lighting dependency |
| **Palette**, **WhatColors**         | They force you to review the app, or to "pay or share with three friends", before you can see results ([Palette](https://justuseapp.com/en/app/6483686620/palette-color-analysis/reviews), [WhatColors](https://grand-screen.com/apps/whatcolors-ai-color-analysis/reviews/)) | The result is always free and shown immediately, and sharing is optional                               |
| Weekly-billed selfie apps           | A $7.99/week charge and surprise renewals ([Trustpilot](https://nl-be.trustpilot.com/review/color-analysis.pro))                                                                                                                                                              | v1 has no subscription and no paywall                                                                  |
| Human colour analysts               | Expensive (about $500), and you have to book                                                                                                                                                                                                                                  | Instant and free                                                                                       |
| Free web quizzes and creator videos | Generic, nothing saved                                                                                                                                                                                                                                                        | A saved "My palette" with best colours, colours to skip and metals, plus a share card                  |

`[source: AIN-2 competitor scan]`

**Wedge:** honest, deterministic results, no dark patterns, and sharing that's never forced. **ASO keywords** (confirmed by the Growth & Virality Lead): color analysis / colour analysis, seasonal color analysis, color season test, what colors suit me, skin undertone, color palette for my skin tone, and the 12 season names (for example "Soft Summer palette", "Deep Winter colors"). Use the US spelling in the US store metadata and the UK spelling in the en-GB/AU localisations. Brand angle: "free, no photo, no paywall".

## 5. Monetization strategy (roadmap only)

**v1 has no login, no profile, no paywall and no subscription** (founder rule, AIN-14). v1 exists to measure whether people finish the quiz, trust the result and share it. Charging for anything would add friction to the exact loop we're measuring. The earlier fake-door price tests are superseded.

Direction for after validation `[source: AIN-1, AIN-5]`:

1. **Freemium with a one-time Pro unlock.** This comes after v1 hits its GO thresholds and passes a separate willingness-to-pay test. Pro would be a deeper per-season guide: makeup and hair, outfit combinations, and a "does this suit me?" check while shopping. It would be the opposite of the weekly-billing pattern users complain about.
2. **Growth stays organic** (content plus shares). Paid acquisition isn't planned, because it isn't expected to pay back at this price point.
3. AI photo analysis is reconsidered only when there's budget and evidence for it.

Price points will be decided and tested internally, and they aren't published here.

## 6. Success metrics and go / iterate / kill thresholds

`[source: AIN-1 §6, minimum samples from AIN-1 and AIN-3 §3]` Metrics are read over the **first 200–500 users**. Below the minimum sample, the result is **inconclusive, not GO**. Paywall metrics are dropped, because v1 has no paywall.

| Metric                                 | Definition (events in `src/application/analytics/events.ts`)                                                                                                                                    | GO                    | ITERATE    | KILL                           |
| -------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------- | ---------- | ------------------------------ |
| **Activation**                         | install (first `app_open`) → `quiz_complete`                                                                                                                                                    | ≥ 60%                 | 40–59%     | < 40%                          |
| **Result trust**                       | "Feels like me" thumbs-up on the result. This event is planned and not in v1 yet                                                                                                                | ≥ 60%                 | 40–59%     | < 40%                          |
| **Share rate** (drives the North Star) | share complete ÷ `result_view` (see the caveat below)                                                                                                                                           | ≥ 15%                 | 6–14.9%    | < 6%                           |
| **K (invite virality)**                | new users whose first open is attributed via `referral_open` ÷ users who reached `result_view`, per weekly cohort (invites per sharer × invite conversion). A lower bound until v1.1, see below | ≥ 0.1 (v2 target 0.3) | 0.05–0.099 | < 0.05 after v2 friend-compare |
| **Retention**                          | D1 / D7 `app_open` with `has_result=true`                                                                                                                                                       | ≥ 20% / ≥ 8%          | secondary  | < 10% / < 4%                   |

**Decision rule:**

- **GO:** activation, result trust and share rate all hit GO, and nothing is at KILL.
- **KILL:** share rate or activation is at KILL after one iteration cycle, or K stays under 0.05 after friend-compare ships.
- **ITERATE:** everything else. Work on the weakest metric first.

Each decision is recorded in the AIN-7 decision log.

> **Share-rate caveat:** `share_sheet_opened` means the sheet was shown, not that anything was sent. expo-sharing and Android's `Share` can't tell a share from a dismissal. Treat `share_sheet_opened / result_view` as an upper bound, `confirmed:true` events (iOS text share) as a lower bound, and `referral_open` as the hard signal that a share reached someone.

## 7. Roadmap

| Phase       | Scope                                                                                                      | Exit criterion                                 |
| ----------- | ---------------------------------------------------------------------------------------------------------- | ---------------------------------------------- |
| **v1, now** | Zero-friction core: quiz → season → palette → share card + invite link, "My palette" home, local-only data | Measured against §6 on the first 200–500 users |
| **v1.1**    | "Feels like me" thumbs-up. Share card carries the link or a QR code. Invite landing page at `/i/{code}`    | Result trust and share rate at GO              |
| **v2**      | **Compare with a friend** (the main K lever) and optional cross-device backup                              | K ≥ 0.1, moving toward 0.3                     |
| **v2+**     | Monetization (§5): one-time Pro unlock, after a willingness-to-pay test                                    | That test passes                               |
| **Later**   | AI photo analysis and ASO localisation                                                                     | Only with budget and evidence                  |

---

## 8. Technical

### v1 principles: zero friction

- **No login.** Identity is a local random UUID generated with `expo-crypto` (`Crypto.randomUUID()`) on first launch and kept on the device.
- **All data stays local** (AsyncStorage). The app works offline and fully in Expo Go.
- **No Firebase Auth and no paywall in v1.** Backend adapters exist behind ports (`src/application/ports/`, adapters in `src/infrastructure/`), so they can be added later without touching the UI.

### Architecture

See **[docs/architecture.md](docs/architecture.md)**. The code is organised in DDD layers (domain → application → infrastructure → presentation), and the UI is built with Atomic Design (atoms → molecules → organisms → templates → screens). Routes live in `src/app/` (Expo Router). The pure scoring logic (the 3-axis, 12-season classifier) has no React Native imports, so it can be tested in isolation.

### Run it

Requirements: Node 22+, and the Expo Go app on a phone, or Xcode with an iOS Simulator runtime.

```bash
npm install
npx expo start            # scan the QR code with Expo Go (iOS / Android)
```

**iOS Simulator:**

```bash
npx expo start --ios      # or press "i" in the running dev server
```

If no simulator boots, open Xcode → Settings → Components, install an iOS runtime, then run `open -a Simulator` and try again.

**Referral deep link in Expo Go** (with the dev server running):

```bash
npx uri-scheme open "exp://127.0.0.1:8081/--/invite?ref=ABCD1234&s=true-winter" --ios
```

In a standalone build, the link is `seasonly://invite?ref=…&s=…`. Shared text uses `https://seasonly.app/i/{code}?s={season}`, set by `INVITE_WEB_BASE` in `src/domain/referral/referral.ts`. `seasonly.app` is a placeholder domain we don't own yet; it will be registered along with the landing page (roadmap v1.1).

**Checks:**

```bash
npm run typecheck         # tsc --noEmit
npm run lint              # expo lint
npm run check:scoring     # deterministic, all 12 seasons reachable
npm test                  # jest-expo: core loop through the real router screens
npm run verify            # typecheck + scoring + tests + iOS bundle check
```

### Share and referral loop

1. On the result screen, **Share my palette** captures the share card as a PNG (`react-native-view-shot`) and opens the share sheet (`expo-sharing`). If capture fails, it falls back to text and a link.
2. **Invite a friend** shares the referral link `…/i/{code}?s={season}`. The code is derived from the local UUID.
3. A friend who opens the link lands on `invite`. The referrer is recorded locally, and the friend is sent into the quiz to compare seasons. Self-referrals are ignored, and **first touch wins**: only the first referrer is recorded and later links are ignored, so K isn't double-counted.

> **Attribution gap (v1):** a friend who doesn't have the app yet loses `ref` and `s` when they install. There's no deferred deep link, and Firebase Dynamic Links has been shut down. So in v1, `referral_open` only counts friends who already have the app. **Until v1.1, K is a lower bound.** Install attribution needs the landing page: pass `ref` through the store link or install referrer, or add a paste-code fallback on the invite screen.

### Release and OTA strategy (EAS Update)

| Channel       | Build profile                     | Who         | What ships                                             |
| ------------- | --------------------------------- | ----------- | ------------------------------------------------------ |
| `development` | `development` (dev client)        | Engineers   | Local and feature work                                 |
| `preview`     | `preview` (internal distribution) | Team and QA | Every merge to `main` → `eas update --channel preview` |
| `production`  | `production` (store)              | Users       | Promoted from preview after QA passes                  |

- `runtimeVersion` uses the `fingerprint` policy: the runtime is a hash of the native project, so an OTA update only reaches binaries with matching native code. JS-only changes ship over the air. Any native change (a new native module, a config plugin, a permission or an Expo SDK bump) changes the fingerprint and requires a new store build.
- OTA updates are for fixes and content. Don't use them to change behaviour that store review would have to approve.
- Roll back by republishing the previous update to the channel (`eas update:republish`).
- The EAS project is `@llaapp/seasonly` (ID `d6727930-bad3-4917-b1fd-1f88a7989189`). The Android version code is managed remotely by EAS (`appVersionSource: remote`, `autoIncrement` on production builds).

### Contributing

See **[CONTRIBUTING.md](CONTRIBUTING.md)** for the branch and PR workflow, commit conventions, and the review and CI gates. In short: branch from `main`, keep PRs small, `npm run verify` must pass, and a PR merges only after review.

### License

See [LICENSE](LICENSE).

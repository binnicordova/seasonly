# Seasonly (MVP)

You answer a 10-question quiz and get your **colour season**: one of 12, with a palette. You can share it as an image card, invite friends with a referral link, keep it under "My palette", and see a fake-door **Pro** paywall.

Built with Expo SDK 58, React Native 0.88, TypeScript (strict) and Expo Router. It runs in **Expo Go**, and it works end to end with **no backend configured**.

## Run it

```bash
npm install
npx expo start          # scan the QR code with Expo Go (iOS/Android)
```

Checks:

```bash
npm run typecheck       # tsc --noEmit
npm run check:scoring   # scoring self-check: deterministic + all 12 seasons reachable
npm test                # jest-expo: full core loop through the real router screens
npm run check:bundle    # expo export --platform ios (bundling check, output in dist-check/)
npm run verify          # all of the above
```

To test the referral deep link in Expo Go, run this while the dev server is running:

```bash
npx uri-scheme open "exp://127.0.0.1:8081/--/invite?ref=ABCD1234&s=true-winter" --ios
```

In a standalone build the link is `seasonly://invite?ref=ABCD1234&s=true-winter`. The app keeps handling both deep-link forms.

**What friends receive:** the share and invite text contain `https://seasonly.app/i/{code}?s={season}` (AIN-10 growth spec). `seasonly.app` is a **placeholder domain** (`INVITE_WEB_BASE` in `src/lib/referral.ts`). That URL does nothing until the founder:

1. registers the domain and hosts a landing page at `/i/{code}`, which links to the App Store / Play Store and redirects to `seasonly://invite?ref={code}&s={season}` when the app is installed, and
2. later, for direct opening, adds iOS Associated Domains / Android App Links (needs a dev build) plus deferred deep linking if install attribution is wanted.

## Core loop

`onboarding` → `quiz` (10 questions) → `result` (season, palette, share card) → **Share my palette** (PNG via `react-native-view-shot` and the `expo-sharing` share sheet; falls back to RN `Share` with text and link) / **Invite a friend** (RN `Share` with the referral link) → **Unlock Pro** (`paywall`, fake door) → `home` ("My palette": best colours, colours to skip, metals, share, invite, Pro and retake).

At launch, `index` routes you to onboarding, the quiz or home based on the local state.

## Architecture

```
src/
  app/                     Expo Router routes (root set via the expo-router plugin `root: ./src/app`)
    _layout.tsx            Stack + providers
    index.tsx              boot gate / redirect
    onboarding.tsx  quiz.tsx  result.tsx  home.tsx
    paywall.tsx            fake-door Pro (modal)
    invite.tsx             deep link handler: seasonly://invite?ref=&s=
  lib/
    scoring.ts             quiz questions + PURE deterministic 12-season classifier (no RN imports)
    seasons.ts             12 seasons: names, copy, palettes, avoid colours, metals
    referral.ts            ref code + invite link + share copy
    share.ts               image share with text fallback
  services/
    types.ts               AuthService / DbService / AnalyticsService interfaces
    analytics-events.ts    typed event map (name → params)
    local.ts               mock: AsyncStorage + console analytics
    firebase.ts            Firebase JS SDK adapter (lazy-loaded)
    index.ts               factory: Firebase if EXPO_PUBLIC_FIREBASE_* set, else mock
  state/AppState.tsx       app state (onboarded, latest result, referral), local-first persistence
  ui/                      theme, Button/SwatchGrid/Card, ShareCard, useShareActions
scripts/scoring-check.ts   exhaustive self-check (runs directly in Node 22.6+ via type stripping)
__tests__/core-loop.test.tsx
```

**Local-first.** All state lives in AsyncStorage (`seasonly:app:v1`), so the app works offline. Remote writes (`saveResult`, `saveProfile`, `saveReferral`, `saveWaitlistIntent`) are fire-and-forget, and a failure only logs a warning.

### Scoring

Each answer adds weights on three axes: **temp** (warm +/cool −), **value** (light +/deep −) and **chroma** (bright +/soft −). Each axis is normalised to [−1, 1] by its maximum reachable magnitude. The axis with the largest |score| is the dominant trait, and a second axis picks the season within that family:

| dominant | rule                    | seasons                                                |
| -------- | ----------------------- | ------------------------------------------------------ |
| temp     | warm/cool × bright/soft | True Spring, True Autumn, True Winter, True Summer     |
| value    | light/deep × warm/cool  | Light Spring, Light Summer, Deep Autumn, Deep Winter   |
| chroma   | bright/soft × warm/cool | Bright Spring, Bright Winter, Soft Autumn, Soft Summer |

`npm run check:scoring` evaluates all **186,624** possible answer combinations. It asserts that the result is deterministic and that every season is reachable (the smallest share is Soft Summer at 3.6%). It also prints one example answer set per season for manual QA.

### Analytics events

These are typed in `src/services/analytics-events.ts`:
`app_open`, `onboarding_start`, `onboarding_complete`, `quiz_start`, `quiz_answer`, `quiz_complete`, `result_view`, `palette_view`, `share_tap`, `share_sheet_opened`, `invite_tap`, `invite_sheet_opened`, `referral_open`, `paywall_view`, `paywall_plan_select`, `paywall_buy_tap`, `waitlist_join`, `paywall_dismiss`, `retake_quiz`.

The KPIs map to events like this:

- **Activation:** `quiz_complete` / `onboarding_start`
- **Viral:** `share_sheet_opened`, `invite_sheet_opened`, `referral_open`

**Share-rate metric note (GO ≥ 10%):** `share_sheet_opened` means the share sheet was shown, **not** that something was shared. expo-sharing (the image share, iOS and Android) and RN `Share` on Android can't tell a share from a Back/dismiss, so they always log `confirmed:false`. Only RN `Share` on iOS (text share / invite) logs `confirmed:true`, when it returns `sharedAction`. Treat `share_sheet_opened / result_view` as an **upper bound** on the share rate. Use `confirmed:true` events as a lower bound, and `referral_open` as the hard signal that a share reached someone.

- **Paywall intent:** `paywall_buy_tap` / `paywall_view`
- **Retention:** `app_open` with `has_result=true`

## What's mocked

| Piece     | Without env (default)                                    | With Firebase env                                                         |
| --------- | -------------------------------------------------------- | ------------------------------------------------------------------------- |
| Auth      | random local id in AsyncStorage                          | Firebase anonymous auth                                                   |
| DB        | AsyncStorage lists per user                              | Firestore (`users/{uid}`, `users/{uid}/results`, `referrals`, `waitlist`) |
| Analytics | `console.log('[analytics]', name, params)`               | Firebase Analytics on **web only**; console fallback on native (see gaps) |
| Payments  | none: fake door, "Coming soon, you're on the early list" | same                                                                      |

## Plug in real Firebase

1. Create a Firebase project at console.firebase.google.com and add a **Web app**. Copy its config.
2. `cp .env.example .env` and fill in the `EXPO_PUBLIC_FIREBASE_*` values. `API_KEY`, `PROJECT_ID` and `APP_ID` are required to switch on Firebase.
3. Under **Authentication → Sign-in method**, enable **Anonymous**.
4. Create a **Firestore** database (production mode) and publish these rules:

   ```
   rules_version = '2';
   service cloud.firestore {
     match /databases/{db}/documents {
       match /users/{uid} {
         allow read, write: if request.auth != null && request.auth.uid == uid;
         match /results/{id} {
           allow read, create: if request.auth != null && request.auth.uid == uid;
         }
       }
       match /referrals/{id} {
         allow create: if request.auth != null && request.resource.data.inviteeUid == request.auth.uid;
       }
       match /waitlist/{id} {
         allow create: if request.auth != null && request.resource.data.uid == request.auth.uid;
       }
     }
   }
   ```

5. Restart with `npx expo start -c`. The factory in `src/services/index.ts` then loads `firebase.ts` lazily. If Firebase init fails, the app falls back to the mock.

`EXPO_PUBLIC_*` values are embedded in the bundle. They are client identifiers, not secrets, and the security rules protect the data. Do not commit `.env` (it is gitignored).

## Enable EAS Update later (prepared, not published)

`app.json` already has `runtimeVersion: { policy: "appVersion" }` and an `updates.url`. `eas.json` defines `development`, `preview` and `production` profiles on matching channels, and `expo-updates` is installed. **Placeholders** to replace:

- `expo.extra.eas.projectId` = `REPLACE_WITH_EAS_PROJECT_ID`
- `expo.updates.url` = `https://u.expo.dev/REPLACE_WITH_EAS_PROJECT_ID`

When you're ready, run these with the company Expo account:

```bash
npx eas-cli@latest login
npx eas-cli@latest init            # writes the real projectId; replace it in updates.url too
npx eas-cli@latest build --profile preview
npx eas-cli@latest update --channel preview --message "..."
```

Nothing here has been run. No `eas init`, build, update or login was done.

## Decisions

The sibling specs (AIN-8 `design-spec`, AIN-9 `analytics-plan`, AIN-10 `growth-spec`) were **not accessible** to this agent ("issue not visible"). Following the brief, I made the calls below. Reconcile them against the specs.

1. **Scoring and palettes** follow the classic 3-axis, 12-season model described above. Tie-breaks: equal |score| resolves in the order temp > value > chroma, and an axis at exactly 0 counts as warm/light/bright. Because of that rule, the distribution leans slightly warm (spring and autumn are about 66% of all combinations). Tune the weights in `QUESTIONS` if the design spec says otherwise.
2. **Quiz:** 10 self-report questions (veins, jewellery, sun, hair, eyes, contrast, white, brights, black, overall look). There is no camera or photo analysis.
3. **Event names** follow GA4 conventions (snake_case, flat params). If AIN-9 uses different names, rename them in `analytics-events.ts`, and TypeScript will flag every call site.
4. **Referral link:** shared text uses `https://seasonly.app/i/<code>?s=<seasonId>` (placeholder domain, see above). The in-app deep link is `seasonly://invite?ref=<8-char code>&s=<seasonId>`, built with `Linking.createURL`, which gives the `exp://…/--/invite?...` form in Expo Go. The ref code is the last 8 alphanumeric characters of the anonymous uid, uppercased. Self-referrals are ignored. The first referrer is kept locally, and every open is written to `referrals`.
5. **Share:** the share card is a 320pt image (season name, tagline, 8 swatches, CTA). iOS image share can't carry text, so the image goes out on its own and **Invite a friend** shares the text and link. On web, or if capture fails, the app uses RN `Share` with text and link.
6. **Paywall:** two plans, Lifetime **$49.99** (selected by default) and Yearly **$29.99**. The CEO changed Lifetime from $4.99 after QA: a lifetime price below the yearly price made Yearly a non-choice and would have skewed the plan-intent data. $49.99 matches the yearly/lifetime ladder that quit-streak apps use. These are test prices for the fake door only. Real pricing should come from the monetization assessment (AIN-5). **Continue** logs `paywall_buy_tap` and `waitlist_join`, saves a waitlist intent, and shows "Coming soon 💌 You're on the early list". No payment SDK is installed.
7. **Routes live in `src/app`**, the SDK 58 template convention, configured through the expo-router plugin `root`.
8. I **added jest-expo** and one integration test so the core loop is verified automatically, since there's no device in the build environment.
9. Bundle IDs are placeholders: `com.appbuilding.seasonly`.

## Known gaps

- **Verified in Expo Go on an Android 15 emulator** (CEO run and QA, AIN-13: PASS). **iOS has not been run** (no simulator runtime on the build machine), and neither has a physical device. Do a 2-minute Expo Go check on an iPhone before demoing.
- **The shared image has no link on it.** Only the Invite action carries the referral link. Consider adding `seasonly.app` or a QR code to the card (QA m2).
- **Firebase adapter is untested against a live project.** It type-checks and bundles.
- **Firebase Auth on native uses in-memory persistence**, so a new anonymous uid is created on each cold start. Local state is unaffected. Fix: `initializeAuth(app, { persistence: getReactNativePersistence(AsyncStorage) })`.
- **Firebase Analytics (JS SDK) does not run on native.** On native the events go to the console. Options: `@react-native-firebase/analytics` (needs a dev build, not Expo Go) or a Cloud Function using the GA4 Measurement Protocol.
- **Invite https domain is a placeholder.** `https://seasonly.app/i/{code}` needs a landing page + redirect (founder action, see "Run it" above). There's no deferred deep linking or install attribution yet.
- No Remote Config / A/B tests and no Crashlytics yet (both need a dev build or native SDK). There are no real payments (RevenueCat later).
- The app icon and splash are Expo template defaults.
- `npm install` reports 36 audit advisories (19 moderate, 17 high) plus deprecation warnings for old `glob` versions. All are transitive dependencies of the Expo CLI, Jest and Firebase toolchain. None was addressed with `npm audit fix --force`, which would break Expo SDK version pinning.

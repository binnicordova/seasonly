# Architecture

Seasonly uses a light **Domain-Driven Design** layering for logic and **Atomic Design** for UI. The goal is to keep
the core quiz, scoring and share logic pure, fast to test and independent of Expo, so storage, analytics or share
mechanics can change without touching it.

## Layers

```
src/
├── domain/          Pure TypeScript: entities, value objects, rules. No React / RN / Expo.
├── application/     Use cases + ports (interfaces) the use cases need.
├── infrastructure/  Adapters that implement ports: storage, sharing, deep links, analytics.
├── ui/              React Native presentation (Atomic Design) + theme / design tokens.
└── app/             Expo Router routes only (thin files that render ui/screens).
```

### `src/domain`: business rules

- Pure TypeScript: seasons and palettes, quiz questions, scoring, referral-code and invite-link rules.
- **Must not import** `react`, `react-native`, `expo-*`, `@react-native-*` or anything from the other layers.
- Deterministic and side-effect free: no `Date.now()`, `Math.random()`, I/O or globals. Pass time and ids in as
  arguments.
- 100% unit-tested with plain Jest (see [CONTRIBUTING](../CONTRIBUTING.md#tests)).

### `src/application`: use cases and ports

- One use case per user intent, e.g. `submitQuiz`, `completeOnboarding`, `recordReferral`, `shareResult`,
  `resetProgress`.
- Declares **ports**, the TypeScript interfaces for what it needs from the outside world: `KeyValueStore`,
  `ProgressRepository`, `ResultRepository`, `UserIdentity`, `Clock`, `Sharer`, `AnalyticsTracker` (bundled as
  `AppServices`).
- Depends only on `domain`. It never imports an adapter. Adapters are injected.
- Unit-tested against in-memory fakes of the ports.

### `src/infrastructure`: adapters

- Implements the ports with real modules: AsyncStorage for persistence, `expo-crypto` `randomUUID` for ids,
  `expo-sharing` / RN `Share` / `react-native-view-shot` for sharing, `expo-linking` for deep links, and a local
  analytics logger.
- `composition.ts` (the composition root) wires the adapters into the use cases once, and the UI receives them
  through a React context provider.
- Every module used here must be included in Expo Go (see [dependencies.md](dependencies.md)).
  The one exception is `expo-iap` (v1.1.0 purchases): `infrastructure/iap/` loads it lazily and Expo Go gets
  `UnavailableCommerce`, so the app still runs there with offers hidden.
- Purchases: `domain/purchases` (catalog + pure entitlement rules), `application/ports/CommerceRepo` +
  `application/purchases/PurchaseService` (grant → save → finish), `infrastructure/iap` (expo-iap adapter). Same
  shape as Trophy Lake's purchase module (PR #42), so fixes port one-to-one.
- Seasonly Extras (v1.1.0, the first paid extra): `domain/extras` (18-colour extended palette, automatic-sheet rules),
  `application/extras/OfferSheetService` (saved sheet state), `ui/hooks/useExtras` (buy / restore / offer_view) and
  `ui/organisms/Extras*` (the card on "My palette", the bottom sheet, HD card and wallpaper exports).

### `src/ui`: presentation (Atomic Design)

```
ui/
├── theme/       Design tokens (colors, spacing, radii, typography, shadows, sizes). One static theme.
├── atoms/       Smallest building blocks: Text, Button, TextButton, Card, Swatch, Offscreen
├── molecules/   Small groups of atoms: SwatchGrid, OptionRow, ProgressBar, StepRow, Section
├── organisms/   Self-contained sections: QuizQuestionCard, ShareCard, ShareActions
├── templates/   Page layouts without data: ScreenTemplate (safe area + scroll + header), LoadingTemplate
├── screens/     Templates + use-case calls: HomeScreen, QuizScreen, ResultScreen, ... and RootLayout
├── hooks/       UI hooks that call application use cases (useShareResult)
└── providers/   AppProvider: session state + use cases, adapters from the composition root
```

- Components only use theme tokens. No hard-coded colors, spacing or font sizes outside `ui/theme`.
- Atoms and molecules are presentational. They take props and render, with no use-case calls.
- Screens are the only UI level that calls application use cases (directly or through `ui/hooks`).
- The UI may import `domain` types and pure helpers (e.g. `getSeason`). It must not import `infrastructure`
  directly, only through the provider set up in the composition root.

### `src/app`: Expo Router routes

Expo Router requires routes in `src/app/`, and `_layout.tsx` files define the navigators. Route files stay **thin**.
They read route params, render a screen, and contain no business logic or styling:

```tsx
// src/app/result.tsx
import { ResultScreen } from '../ui/screens/ResultScreen';
export default ResultScreen;
```

`src/app/_layout.tsx` re-exports `ui/screens/RootLayout`, which mounts the providers and the `Stack`.

There is no `ThemeProvider` yet: v1 has one static theme, so components import tokens from `ui/theme` directly.
Add a provider only when runtime theming (e.g. dark mode) is scoped.

## The dependency rule

Dependencies point **inward**. An outer layer can depend on an inner one, never the reverse:

```
app (routes) ──▶ ui ──▶ application ──▶ domain
                         ▲
infrastructure ──────────┘  (implements application ports, uses domain types)
```

| Layer            | May import                                       | Must not import                    |
| ---------------- | ------------------------------------------------ | ---------------------------------- |
| `domain`         | nothing outside `domain`                         | React, RN, Expo, any other layer   |
| `application`    | `domain`                                         | `infrastructure`, `ui`, RN, Expo   |
| `infrastructure` | `domain`, `application` (ports), Expo/RN modules | `ui`, `app`                        |
| `ui`             | `domain`, `application`, RN, Expo UI modules     | `infrastructure` (except via root) |
| `app`            | `ui`, `expo-router`                              | anything else                      |

`eslint.config.js` enforces this with a `no-restricted-imports` override per folder, so `npm run lint` (and CI)
fails on a violation.

## Folder map (refactor PR, AIN-19)

Before → after. The refactor is behaviour-preserving: the core-loop test passes unchanged apart from import paths.
AIN-20 then removed Firebase and the paywall, and replaced the identity adapter (see "Local identity and storage" below).

| Before                             | After                                                                                                                                             |
| ---------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/lib/scoring.ts`               | `src/domain/season/seasonId.ts`, `src/domain/quiz/{questions,scoring}.ts`, `src/domain/quiz/result.ts` (`createResultRecord`)                     |
| `src/lib/seasons.ts`               | `src/domain/season/seasons.ts`                                                                                                                    |
| `src/lib/referral.ts`              | `src/domain/referral/referral.ts` (codes, links, share text) + `src/infrastructure/linking/deepLinks.ts` (`buildInviteLink`, uses `expo-linking`) |
| `src/lib/share.ts`                 | port `src/application/ports/Sharer.ts` + adapter `src/infrastructure/sharing/ExpoSharer.ts`                                                       |
| `src/services/types.ts`            | `src/application/ports/*.ts` (one port per file) + `src/domain/progress/progress.ts`                                                              |
| `src/services/local.ts`            | `src/infrastructure/{storage/LocalResultRepository,identity/*,analytics/LocalAnalytics}.ts`                                                       |
| `src/services/analytics-events.ts` | `src/application/analytics/events.ts` (event names + payload types)                                                                               |
| `src/services/firebase.ts`         | `src/infrastructure/firebase/FirebaseServices.ts` (removed in AIN-20)                                                                             |
| `src/services/index.ts`            | `src/infrastructure/composition.ts` (composition root)                                                                                            |
| `src/state/AppState.tsx`           | use cases in `src/application/usecases/` + `src/ui/providers/AppProvider.tsx` + `src/infrastructure/storage/KeyValueProgressRepository.ts`        |
| `src/ui/theme.ts`                  | `src/ui/theme/tokens.ts`                                                                                                                          |
| `src/ui/components.tsx`            | `src/ui/atoms/{Button,Card}.tsx`, `src/ui/molecules/SwatchGrid.tsx`                                                                               |
| `src/ui/ShareCard.tsx`             | `src/ui/organisms/ShareCard.tsx`                                                                                                                  |
| `src/ui/useShareActions.ts`        | `src/ui/hooks/useShareResult.ts` (calls the `shareResult` / `inviteFriend` use cases)                                                             |
| `src/app/*.tsx` (screen bodies)    | `src/ui/screens/*Screen.tsx`; `src/app/*.tsx` are 3-line route files                                                                              |
| `src/app/paywall.tsx`              | `src/ui/screens/PaywallScreen.tsx` + `joinWaitlist` use case (removed in AIN-20)                                                                  |

Tree:

```
src/
├── domain/
│   ├── quiz/          questions.ts, scoring.ts, result.ts, scoring.test.ts
│   ├── season/        seasonId.ts, seasons.ts
│   ├── referral/      referral.ts, referral.test.ts
│   └── progress/      progress.ts
├── application/
│   ├── ports/         KeyValueStore.ts, ProgressRepository.ts, ResultRepository.ts, IdentityStore.ts, IdGenerator.ts,
│   │                  Clock.ts, Sharer.ts, AnalyticsTracker.ts, AppServices.ts
│   ├── analytics/     events.ts
│   └── usecases/      getOrCreateUserId, startSession, completeOnboarding, submitQuiz, recordReferral, resetProgress, shareResult
│                      (+ inviteFriend); fakes.ts + usecases.test.ts
├── infrastructure/
│   ├── storage/       AsyncStorageStore.ts, KeyValueProgressRepository.ts, LocalResultRepository.ts, persistence.test.ts
│   ├── identity/      KeyValueIdentityStore.ts, ExpoIdGenerator.ts (expo-crypto)
│   ├── clock/         SystemClock.ts
│   ├── sharing/       ExpoSharer.ts
│   ├── linking/       deepLinks.ts
│   ├── analytics/     LocalAnalytics.ts
│   └── composition.ts
├── ui/
│   ├── theme/  atoms/  molecules/  organisms/  templates/  screens/  hooks/  providers/
└── app/               _layout.tsx, index.tsx, onboarding.tsx, quiz.tsx, result.tsx, invite.tsx, home.tsx
```

`src/domain/quiz/scoring.ts` keeps `.ts` extensions on its relative imports so `npm run check:scoring` can run it
directly in Node (type stripping); Metro and `tsc` accept both forms.

## Local identity and storage (AIN-20)

v1 has no login, backend or env vars. Everything is on the device, in AsyncStorage.

- **Identity:** the `getOrCreateUserId` use case loads the id from the `IdentityStore` port. On first launch it
  asks the `IdGenerator` port for a new id (`expo-crypto` `randomUUID()`, UUID v4) and saves it under
  `seasonly:uid`. Every later launch reuses it. The id is shown on the Home screen's About line (`testID="install-id"`).
- **Progress** (`seasonly:app:v1`): onboarding flag, latest result, first referral code.
- **History** (`seasonly:db:<uid>:results|profile|referrals`): every quiz result (last 50), a small profile and the
  first referral open.
- **Referrals are first-touch:** once `referredBy` is set, later invite links write nothing.
- **Boot never hangs:** `AppProvider` catches boot failures and still sets `loaded`, starting from a fresh session.

## Native UI: Expo UI (SwiftUI) decision

`@expo/ui/swift-ui` ([docs](https://docs.expo.dev/versions/v58.0.0/sdk/ui/swift-ui/)) was checked on 2026-12-22. Its
SDK 58 page shows **"iOS, tvOS, Included in Expo Go"** (recommended version `~58.2.0`), so it meets our Expo Go rule.
The Android counterpart `@expo/ui/jetpack-compose`
([docs](https://docs.expo.dev/versions/v58.0.0/sdk/ui/jetpack-compose/)) also shows "Included in Expo Go".

**Decision:** Expo UI is **allowed**, but **not adopted in v1**. v1 keeps cross-platform React Native components
because:

1. SwiftUI components are iOS/tvOS only. Every use needs a platform split (`Atom.ios.tsx` + an Android/web
   implementation), which doubles UI surface area and test cost for a small v1.
2. The core screens (quiz options, swatches, share card) are custom visuals that SwiftUI primitives don't express,
   and the share card must be captured by `react-native-view-shot` as a plain RN view tree.
3. Web is a target (`react-dom`), and Expo UI has no web implementation.

If the Designer later wants native controls (e.g. `Picker`, `Switch`, `BottomSheet`), add `@expo/ui` with
`npx expo install @expo/ui`, use it only inside **atoms** behind the same props as the RN fallback, and record it in
[dependencies.md](dependencies.md).

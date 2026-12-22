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
  `ResultRepository`, `IdGenerator`, `Clock`, `Sharer`, `AnalyticsTracker`.
- Depends only on `domain`. It never imports an adapter. Adapters are injected.
- Unit-tested against in-memory fakes of the ports.

### `src/infrastructure`: adapters

- Implements the ports with real modules: AsyncStorage for persistence, `expo-crypto` `randomUUID` for ids,
  `expo-sharing` / RN `Share` / `react-native-view-shot` for sharing, `expo-linking` for deep links, and a local
  analytics logger.
- `composition.ts` (the composition root) wires the adapters into the use cases once, and the UI receives them
  through a React context provider.
- Every module used here must be included in Expo Go (see [dependencies.md](dependencies.md)).

### `src/ui`: presentation (Atomic Design)

```
ui/
├── theme/       Design tokens (colors, spacing, radii, typography, shadows) + ThemeProvider/useTheme
├── atoms/       Smallest building blocks: Text, Button, Swatch, Icon, Spacer
├── molecules/   Small groups of atoms: SwatchGrid, OptionRow, ProgressBar, PlanCard
├── organisms/   Self-contained sections: QuizQuestionCard, ResultHero, ShareCard, InvitePanel
├── templates/   Page layouts without data: ScreenTemplate (safe area + scroll + footer CTA)
├── screens/     Templates + use-case calls: HomeScreen, QuizScreen, ResultScreen, ...
└── hooks/       UI hooks that call application use cases (useQuiz, useShareResult)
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

`src/app/_layout.tsx` mounts the providers (theme, services/composition root) and the `Stack`.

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

The refactor PR should enforce this with an ESLint `no-restricted-imports` override per folder, so CI catches
violations.

## Target folder map (next refactor PR)

Current → target. The refactor is behaviour-preserving, so existing tests must pass unchanged apart from import paths.

| Current                            | Target                                                                                          |
| ---------------------------------- | ----------------------------------------------------------------------------------------------- |
| `src/lib/scoring.ts`               | `src/domain/quiz/{questions,scoring}.ts`                                                        |
| `src/lib/seasons.ts`               | `src/domain/season/seasons.ts`                                                                  |
| `src/lib/referral.ts`              | `src/domain/referral/referral.ts` (pure link/code rules)                                        |
| `src/lib/share.ts`                 | port `src/application/ports/Sharer.ts` + adapter `src/infrastructure/sharing/`                  |
| `src/services/types.ts`            | `src/application/ports/*.ts` (one port per file)                                                |
| `src/services/local.ts`            | `src/infrastructure/storage/AsyncStorageStore.ts`, `infrastructure/analytics/LocalAnalytics.ts` |
| `src/services/analytics-events.ts` | `src/application/analytics/events.ts` (event names + payload types)                             |
| `src/services/firebase.ts`         | **removed** (Firebase out of v1, see dependencies.md)                                           |
| `src/services/index.ts`            | `src/infrastructure/composition.ts` (composition root)                                          |
| `src/state/AppState.tsx`           | use cases in `src/application/usecases/` + `src/ui/providers/AppProvider.tsx`                   |
| `src/ui/theme.ts`                  | `src/ui/theme/{tokens,ThemeProvider}.ts(x)`                                                     |
| `src/ui/components.tsx`            | `src/ui/atoms/Button.tsx`, `src/ui/molecules/SwatchGrid.tsx`, `src/ui/atoms/Card.tsx`           |
| `src/ui/ShareCard.tsx`             | `src/ui/organisms/ShareCard.tsx`                                                                |
| `src/ui/useShareActions.ts`        | `src/ui/hooks/useShareResult.ts` (calls `shareResult` use case)                                 |
| `src/app/*.tsx` (screen bodies)    | `src/ui/screens/*Screen.tsx`, with `src/app/*.tsx` reduced to thin route files                  |
| `src/app/paywall.tsx`              | **removed** (paywall out of v1)                                                                 |

Final target tree:

```
src/
├── domain/
│   ├── quiz/          questions.ts, scoring.ts, scoring.test.ts
│   ├── season/        seasons.ts
│   └── referral/      referral.ts, referral.test.ts
├── application/
│   ├── ports/         KeyValueStore.ts, IdGenerator.ts, Clock.ts, Sharer.ts, AnalyticsTracker.ts
│   ├── analytics/     events.ts
│   └── usecases/      submitQuiz.ts, completeOnboarding.ts, recordReferral.ts, shareResult.ts, resetProgress.ts (+ tests)
├── infrastructure/
│   ├── storage/       AsyncStorageStore.ts
│   ├── ids/           ExpoCryptoIdGenerator.ts
│   ├── sharing/       ExpoSharer.ts
│   ├── analytics/     LocalAnalytics.ts
│   └── composition.ts
├── ui/
│   ├── theme/  atoms/  molecules/  organisms/  templates/  screens/  hooks/  providers/
└── app/               _layout.tsx, index.tsx, onboarding.tsx, quiz.tsx, result.tsx, invite.tsx, home.tsx
```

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

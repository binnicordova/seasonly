# Dependencies (Expo Go audit)

Seasonly targets **Expo SDK 58** and must run in **Expo Go**. Every native module must show **"Included in Expo
Go"** on its docs.expo.dev page (see [CONTRIBUTING](../CONTRIBUTING.md#native-modules-expo-go-only)).

**Audit date:** 2026-12-22. Each linked page was fetched from `docs.expo.dev/versions/v58.0.0/...` and its header
checked for the "Included in Expo Go" badge. As a control, pages for modules that are not in Expo Go
(e.g. `expo-dev-client`) don't show the badge.

Legend: **Native** = ships native (iOS/Android) code, so it must be in Expo Go. **JS** = pure JavaScript/TypeScript.
**Core** = part of the Expo/React Native runtime itself.

## Runtime dependencies (`dependencies`)

| Package                                     | Installed                           | Type   | Expo Go (SDK 58)      | Docs                                                                               | v1 status                                  |
| ------------------------------------------- | ----------------------------------- | ------ | --------------------- | ---------------------------------------------------------------------------------- | ------------------------------------------ |
| `expo`                                      | ~58.1.5                             | Core   | Yes (the runtime)     | [expo](https://docs.expo.dev/versions/v58.0.0/sdk/expo/)                           | Keep                                       |
| `react`                                     | 19.3.0                              | JS     | n/a                   | n/a                                                                                | Keep                                       |
| `react-dom`                                 | 19.3.0                              | JS     | n/a (web only)        | n/a                                                                                | Keep (web target)                          |
| `react-native`                              | 0.88.2                              | Core   | Yes (the runtime)     | n/a                                                                                | Keep                                       |
| `@react-native-async-storage/async-storage` | 2.2.0                               | Native | ✅ Included           | [async-storage](https://docs.expo.dev/versions/v58.0.0/sdk/async-storage/)         | Keep (chosen storage)                      |
| `expo-crypto`                               | ~58.0.9                             | Native | ✅ Included           | [crypto](https://docs.expo.dev/versions/v58.0.0/sdk/crypto/)                       | Keep (local UUID, AIN-20)                  |
| `expo-constants`                            | ~58.0.16                            | Native | ✅ Included           | [constants](https://docs.expo.dev/versions/v58.0.0/sdk/constants/)                 | Keep                                       |
| `expo-linking`                              | ~58.0.18                            | Native | ✅ Included           | [linking](https://docs.expo.dev/versions/v58.0.0/sdk/linking/)                     | Keep (deep links / invites)                |
| `expo-router`                               | ~58.1.2                             | Native | ✅ Included           | [router](https://docs.expo.dev/versions/v58.0.0/sdk/router/)                       | Keep                                       |
| `expo-sharing`                              | ~58.0.25                            | Native | ✅ Included           | [sharing](https://docs.expo.dev/versions/v58.0.0/sdk/sharing/)                     | Keep (share card)                          |
| `expo-status-bar`                           | ~58.0.6                             | Native | ✅ Included           | [status-bar](https://docs.expo.dev/versions/v58.0.0/sdk/status-bar/)               | Keep                                       |
| `expo-updates`                              | ~58.0.25                            | Native | ✅ Included           | [updates](https://docs.expo.dev/versions/v58.0.0/sdk/updates/)                     | Keep (EAS Update)                          |
| `react-native-safe-area-context`            | ~5.11.1                             | Native | ✅ Included           | [safe-area-context](https://docs.expo.dev/versions/v58.0.0/sdk/safe-area-context/) | Keep                                       |
| `react-native-screens`                      | ~4.31.0                             | Native | ✅ Included           | [screens](https://docs.expo.dev/versions/v58.0.0/sdk/screens/)                     | Keep                                       |
| `react-native-view-shot`                    | 6.1.1                               | Native | ✅ Included ⚑         | [captureRef](https://docs.expo.dev/versions/v58.0.0/sdk/captureRef/)               | Keep (flagged, see below)                  |
| `expo-iap`                                  | 6.9.0 (pinned, same as Trophy Lake) | Native | ❌ **Not in Expo Go** | [expo-iap](https://hyochan.github.io/expo-iap/)                                    | v1.1.0 real purchases (AIN-201), see below |

## Dev dependencies (`devDependencies`)

All are build/test tooling and are never bundled into the app, so Expo Go doesn't apply.

| Package                         | Installed | Type | Purpose                                     |
| ------------------------------- | --------- | ---- | ------------------------------------------- |
| `@testing-library/react-native` | ^14.1.1   | JS   | Component / flow tests                      |
| `@types/jest`                   | ^30.0.0   | JS   | Jest typings                                |
| `@types/react`                  | ~19.3.0   | JS   | React typings                               |
| `eslint`                        | ^9.0.0    | JS   | Linting                                     |
| `eslint-config-expo`            | ~58.0.4   | JS   | Expo ESLint flat config                     |
| `eslint-config-prettier`        | ^10.2.0   | JS   | Turns off rules that conflict with Prettier |
| `jest`                          | ^30.5.2   | JS   | Test runner                                 |
| `jest-expo`                     | ~58.0.18  | JS   | Jest preset for Expo                        |
| `prettier`                      | ^3.10.3   | JS   | Formatting                                  |
| `typescript`                    | ~6.0.3    | JS   | Type checking (strict)                      |

## v1 changes (done in AIN-20)

### Removals (zero-friction core)

| Package / feature                                | Why                                                                                                                              | Action                                                                                                                                                                                      |
| ------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `firebase` (JS SDK: auth, firestore, analytics)  | v1 is a zero-friction, local-first core: no sign-in, no backend, no network dependency at startup. Also drops a large JS bundle. | Remove the package, `src/infrastructure/firebase/`, and the `EXPO_PUBLIC_FIREBASE_*` keys in `.env.example`. Analytics events stay behind the `AnalyticsTracker` port with a local adapter. |
| Paywall (`src/app/paywall.tsx`, waitlist intent) | Monetization comes after validation, and v1 has no friction before the core loop and share.                                      | Remove the route, `PlanId`/`WaitlistIntent` and paywall analytics events.                                                                                                                   |

### Additions

| Package                                     | Type   | Expo Go (SDK 58) | Recommended version | Docs                                                                       | Purpose                                                       |
| ------------------------------------------- | ------ | ---------------- | ------------------- | -------------------------------------------------------------------------- | ------------------------------------------------------------- |
| `expo-crypto`                               | Native | ✅ Included      | ~58.0.9             | [crypto](https://docs.expo.dev/versions/v58.0.0/sdk/crypto/)               | `Crypto.randomUUID()` for local user ids and result ids       |
| `@react-native-async-storage/async-storage` | Native | ✅ Included      | 2.2.0 (installed)   | [async-storage](https://docs.expo.dev/versions/v58.0.0/sdk/async-storage/) | **Chosen storage**: key-value persistence of profile + result |

Installed with `npx expo install expo-crypto` (AIN-20). `firebase` was removed with `npm uninstall firebase`, together with `src/infrastructure/firebase/`, the paywall route/screen, the `joinWaitlist` use case, the paywall analytics events and the `EXPO_PUBLIC_FIREBASE_*` keys.

**Storage choice:** AsyncStorage only. v1 persists one small JSON document (onboarding flag, latest result,
referral). That is a key-value need with no queries, so AsyncStorage is enough and already installed.
`expo-sqlite` ([docs](https://docs.expo.dev/versions/v58.0.0/sdk/sqlite/), ✅ Included in Expo Go, `~58.0.19`)
was evaluated and is **not added**. Revisit it only if we need result history with queries. It's behind the
`KeyValueStore` / `ResultRepository` ports either way, so swapping is an infrastructure-only change.

### Evaluated, not added in v1

| Package                      | Expo Go (SDK 58)        | Docs                                                                              | Decision                                                                                              |
| ---------------------------- | ----------------------- | --------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| `@expo/ui` (SwiftUI)         | ✅ Included (iOS, tvOS) | [swift-ui](https://docs.expo.dev/versions/v58.0.0/sdk/ui/swift-ui/)               | Allowed, not adopted in v1. See [architecture.md](architecture.md#native-ui-expo-ui-swiftui-decision) |
| `@expo/ui` (Jetpack Compose) | ✅ Included (Android)   | [jetpack-compose](https://docs.expo.dev/versions/v58.0.0/sdk/ui/jetpack-compose/) | Same as above                                                                                         |
| `expo-sqlite`                | ✅ Included             | [sqlite](https://docs.expo.dev/versions/v58.0.0/sdk/sqlite/)                      | Not needed yet (see storage choice)                                                                   |

## ⚑ Flag: `react-native-view-shot`

`react-native-view-shot` is a **third-party** native module, not an `expo-*` package, so it was flagged for
verification. Result: its SDK 58 page
([captureRef](https://docs.expo.dev/versions/v58.0.0/sdk/captureRef/)) shows **"Android, iOS, Web, Included in Expo
Go"** with recommended version **6.1.1**, which is exactly what is installed. **It stays.** Keep it pinned to the
version the docs recommend (`npx expo install react-native-view-shot`), because Expo Go ships one specific native
build of it.

## Version drift

Installed versions match or are newer patch releases than the docs' recommended versions (e.g. `expo-linking`
~58.0.18 vs ~58.0.17, `expo-sharing` ~58.0.25 vs ~58.0.24). `npm run doctor` (in CI) is the source of truth for
SDK compatibility.

## v1.1.0: real purchases (`expo-iap`, AIN-201)

`expo-iap` (Google Play Billing + StoreKit, config plugin in `app.json`) is the **first module that isn't in Expo Go**.
It is the founder-rule default for in-app purchases; `react-native-iap` isn't needed. It is pinned to the version
Trophy Lake ships (PR #42) so both apps share one purchase module.

- `loadExpoIap()` requires it lazily and returns null in Expo Go (and on web), so the app falls back to
  `UnavailableCommerce`: no products, every offer and Restore stay hidden, and **the core flow still runs in Expo Go**.
- Real purchases need a development build (`eas build --profile development`) or a store build. The new native
  module changes the runtime fingerprint, so v1.1.0 is a new store binary; OTA updates for 1.0.x binaries don't reach it.
- Kill-switch: `purchases_enabled` in `src/infrastructure/config/featureFlags.ts`, flipped over the air with `eas update`.

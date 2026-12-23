# Releasing Seasonly

Seasonly is **OTA-first**: most changes reach users as EAS Updates without a store review. A new store binary is built only when the native layer changes.

- EAS project: `@llaapp/seasonly` (`d6727930-bad3-4917-b1fd-1f88a7989189`), Android package `com.appbuilding.seasonly`.
- Channels: `preview` (internal APK builds, QA) and `production` (Google Play builds).
- `runtimeVersion: { "policy": "fingerprint" }`: the runtime is a hash of the native project. An update only installs on binaries with the same fingerprint, so a JS update can never crash an older binary that lacks a native module.
- Android `versionCode` lives on EAS (`appVersionSource: remote`) and auto-increments on every production build. `expo.version` in `app.json` is the user-visible version name.
- Signing: EAS-managed upload keystore (remote credentials). Google Play App Signing holds the app signing key.

## Decision rule: OTA update or new store build?

| Change                                                                                                    | Ship as                                    |
| --------------------------------------------------------------------------------------------------------- | ------------------------------------------ |
| JS/TS code, styles, copy, quiz questions, palettes, images bundled by Metro                               | **OTA update**                             |
| Bug fix in JS                                                                                             | **OTA update**                             |
| Add/upgrade/remove a package with native code (`npx expo install …` of a native module)                   | **New store build**                        |
| `app.json` native config: plugins, permissions, icon, adaptive icon, splash, package, scheme, orientation | **New store build**                        |
| Expo SDK / React Native upgrade                                                                           | **New store build**                        |
| Anything that changes what the store listing, Data safety or privacy policy says                          | Update those first, then ship (either way) |

When unsure, run `HOME=/Users/binnicordova NODE_USE_ENV_PROXY=1 npx expo-updates fingerprint:generate --platform android` (or `eas fingerprint:compare`) and compare it with the latest production build's runtime version on expo.dev. Different fingerprint → new store build. The fingerprint policy makes this safe even if someone forgets: an update with a new fingerprint simply doesn't reach old binaries.

Don't use OTA updates to add behaviour that store review would need to approve (Google Play policy on dynamic code).

## Automated OTA (GitHub Actions, `.github/workflows/eas-update.yml`)

- **Merge to `main`** → `eas update --channel preview` (Android). QA tests it on the preview APK.
- **Push a tag `v*`** (for example `git tag v1.0.1 && git push origin v1.0.1`) → `eas update --channel production`.
- Needs the repository secret **`EXPO_TOKEN`**. Without it the workflow is skipped with a warning.
  Founder step: expo.dev → Account settings → **Access tokens → Create token** (`github-actions-seasonly`), then GitHub → `binnicordova/seasonly` → Settings → Secrets and variables → Actions → **New repository secret** `EXPO_TOKEN`.

Rollback: `eas update:republish --group <previous-group-id>` on the same channel, or `eas update:rollback`.

## New store build (native changes)

Cloud builds only (no local Gradle):

```sh
HOME=/Users/binnicordova NODE_USE_ENV_PROXY=1 eas build -p android --profile production --non-interactive
HOME=/Users/binnicordova NODE_USE_ENV_PROXY=1 eas build -p android --profile preview --non-interactive   # sideload APK for QA
```

Then submit. The **first** upload of a new Android app must be manual in Play Console (see `store/play-console-steps.md`). After the founder adds a Google Play service-account key to EAS credentials:

```sh
HOME=/Users/binnicordova NODE_USE_ENV_PROXY=1 eas submit -p android --profile production --latest --non-interactive
```

The `submit.production` profile uploads to the **production** track as a **draft**; a human publishes it in Play Console.

## Store metadata

Listing copy, Data safety, content rating and target audience answers live in `store/`. The privacy policy is `docs/privacy/index.html`, served by GitHub Pages at https://binnicordova.github.io/seasonly/privacy/.

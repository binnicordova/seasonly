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
- **Push a tag `v*`** (for example `git tag v1.0.1 && git push origin v1.0.1`) → `eas update --channel production`. Before publishing, the job checks that a finished production build has the same runtime (fingerprint) as the tagged commit. If none does, or if the fingerprint or the EAS query fails, the job fails without publishing. GitHub runs the workflow file from the tagged commit, so a tag on a branch cut before this guard existed needs the guarded `eas-update.yml` first (see the next section, step 2).
- Needs the repository secret **`EXPO_TOKEN`**. Without it the workflow is skipped with a warning.
  Founder step: expo.dev → Account settings → **Access tokens → Create token** (`github-actions-seasonly`), then GitHub → `binnicordova/seasonly` → Settings → Secrets and variables → Actions → **New repository secret** `EXPO_TOKEN`.

Rollback: `eas update:republish --group <previous-group-id>` on the same channel, or `eas update:rollback`.

## When `main` is ahead of the live binary

Once a native change merges to `main`, `main` has a new fingerprint. Updates published from `main` then only reach the **next** store build, not the binary users already have. To ship a JS-only fix to the live binary in the meantime, publish from a release branch cut at the commit that binary was built from:

```sh
# 1. Find the live binary's commit and runtime by the version code that is live on Google Play
#    (Play Console → Test and release → Production → Releases). Don't just take the latest finished
#    build: once a newer build is finished but still in review, that build is not the live one.
LIVE_VERSION_CODE=4
read LIVE_COMMIT LIVE_RUNTIME < <(HOME=/Users/binnicordova NODE_USE_ENV_PROXY=1 eas build:list -p android --build-profile production --status finished --limit 20 --json --non-interactive \
  | jq -er --arg vc "$LIVE_VERSION_CODE" 'first(.[] | select(.appBuildVersion == $vc)) | "\(.gitCommitHash) \(.runtime.version)"')
[ -n "$LIVE_RUNTIME" ] && echo "versionCode $LIVE_VERSION_CODE: commit $LIVE_COMMIT, runtime $LIVE_RUNTIME" \
  || echo "STOP: no finished production build has versionCode $LIVE_VERSION_CODE"
# 2. Branch from that commit (if release/1.0 already exists: git switch release/1.0 && git pull, then cherry-pick).
#    Tag pushes run the workflow file *from the tagged commit*, and the live binary's commit may predate the
#    runtime guard in eas-update.yml, so bring the guarded workflow over from main first. .github/ and docs/
#    are not fingerprint sources, so this doesn't change the runtime.
git fetch origin main
git switch -c release/1.0 "$LIVE_COMMIT"
git checkout origin/main -- .github/workflows/eas-update.yml
grep -q 'Check a production build exists for this runtime' .github/workflows/eas-update.yml || echo "STOP: workflow has no runtime guard"
git commit -m "ci: production OTA runtime guard on release/1.0"
#    Then cherry-pick JS-only fixes (no app.json, package or native changes).
git cherry-pick <js-fix-sha>
# 3. The fingerprint must still equal the live runtime. On STOP, drop the native change; don't tag.
NOW_RUNTIME=$(HOME=/Users/binnicordova NODE_USE_ENV_PROXY=1 npx expo-updates fingerprint:generate --platform android | jq -er .hash)
if [ -n "$NOW_RUNTIME" ] && [ "$NOW_RUNTIME" = "$LIVE_RUNTIME" ]; then echo "OK: runtime $NOW_RUNTIME matches the live binary"
else echo "STOP: runtime '$NOW_RUNTIME' is not the live runtime '$LIVE_RUNTIME'"; false; fi
# 4. Push the branch, then tag on it. The tag workflow checks the runtime again, then publishes to production.
git push origin release/1.0
git tag v1.0.1 && git push origin v1.0.1
```

Make the same fix on `main` too, so the next binary includes it.

**Current state (2026-12-24):** the production binary, Android build `4` (1.0.0, in Google Play review), was built from `009e2d6` with runtime `f63c112499512321fd3fdd5b34f1f886ce99e1c5`. PR #12 (`df6d7be`, unused permissions blocked) changed `main`'s runtime to `28770b6e2c0852fe981e6ce522812536c5cfadbf`. Production OTA fixes for 1.0.0 therefore go through `release/1.0`. Updates from `main` reach users after build 5 ships.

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

## Release candidate: AI testers (once per version, AIN-173)

Run once per version, **after feature freeze and before the store build is submitted**. Never per
PR. Uses the shared testers repo `binnicordova/ainohuman-testers` (template
`pierridotite/mobile-agent-testers`), 6 Android personas, no iOS. Seasonly has no remote analytics,
so the template's default `block_hosts` are enough:

```sh
gh workflow run agent-testers.yml -R binnicordova/ainohuman-testers \
  -f source_repo=binnicordova/seasonly -f app_dir=. -f ref=<release branch or full SHA> \
  -f app_id=com.appbuilding.seasonly -f brief=briefs/seasonly.md \
  -f android_personas=malik,grace,anna,lucia,kenji,felipe -f ios_personas=none
gh run list -R binnicordova/ainohuman-testers -w agent-testers.yml -L 1   # run id and status
```

- The brief (`briefs/seasonly.md` in the testers repo) says: no sign-up, take the quiz twice with the
  same answers (same season), open the result share sheet and close it, no purchase in v1.
- Results are encrypted with the founder's key. The founder allowed agents to decrypt
  (2027-01-01): in a clone of the testers repo run `bash scripts/collect.sh <run id>`, then read
  `runs/<id>/SUMMARY.md` and the screenshots. Never open, print or copy anything under
  `~/.mobile-agent-testers/`, and never handle the Claude sign-in.
- Triage (QA): open the screenshots before trusting a finding. Only crashes, data loss, a broken
  start, purchase or share, and store-policy problems block the release; fix them on the release
  branch and re-run only the personas that hit them. Everything else goes to the next version.
- Then one quick smoke run on the Samsung: install, launch, quiz to result, share sheet, Back.

## Store metadata

Listing copy, Data safety, content rating and target audience answers live in `store/`. The privacy policy is `docs/privacy/index.html`, served by GitHub Pages at https://binnicordova.github.io/seasonly/privacy/.

# Play Console "App content" answers — Seasonly v1

Play Console → **Policy and programs → App content**. Answers are based on the code at the release commit (zero-friction core, PR #4): storage is AsyncStorage on the device, analytics only log to the console, there is no HTTP client, Firebase, ads SDK or login. The only network traffic is the `expo-updates` check against `u.expo.dev`.

If a future version adds analytics, crash reporting, accounts or ads, **these answers and the privacy policy must be updated before that version ships** (an OTA update counts).

## Privacy policy

`https://binnicordova.github.io/seasonly/privacy/`

## App access

**All functionality is available without any access restrictions.** (No login, no paywall, no region lock.)

## Ads

**No, my app does not contain ads.**

## Content rating (IARC questionnaire)

- Email: llaapp.solutions@gmail.com
- Category: **All other app types** (not a game, not social/communication, not a reference/news app)
- Answer **No** to every question:
  - Violence, blood, gore: No
  - Sexuality, nudity: No
  - Language (profanity, crude humour): No
  - Controlled substances (drugs, alcohol, tobacco): No
  - Gambling or simulated gambling: No
  - Users can interact or exchange content with other users in the app: **No** (sharing goes out through the system share sheet; there is no in-app chat or user-generated content visible to others)
  - Shares the user's current physical location with other users: No
  - Allows users to purchase digital goods: No
  - Unrestricted internet access (web browser / search engine): No
  - Is this a web browser or search engine: No
  - Contains news / is a news app: No
- Expected result: IARC 3+ / Everyone / PEGI 3 / USK 0.

## Target audience and content

- Target age groups: **18 and over** (Play groups: 18+). The app's audience is adults interested in fashion and beauty. Choosing 18+ only avoids the Families policy requirements for a v1 that was not designed for children.
- Could the app unintentionally appeal to children? **No** (plain quiz about clothing colours, no cartoon characters, no child-directed content).
- Store listing will not be shown as "Teacher Approved" / not opted into Designed for Families.

> Product note: the README targets roughly 16–35. If the founder wants 16–17 included, select "13–15"/"16–17" carefully: any group under 18 brings extra Families/teen policy review. Recommendation: 18+ for v1.

## Data safety

| Section                                                               | Answer                                |
| --------------------------------------------------------------------- | ------------------------------------- |
| Does your app collect or share any of the required user data types?   | **No**                                |
| Is all of the user data collected by your app encrypted in transit?   | Not asked when the answer above is No |
| Do you provide a way for users to request that their data is deleted? | Not asked when the answer above is No |

Why "No" is accurate (Google's definitions: "collect" = transmitted off the device by the app; data processed only on the device is not collected):

- Quiz answers, result history, onboarding flag, the random on-device UUID and received invite codes are stored only in on-device app storage and never transmitted.
- Analytics events are written to the local console log only (`src/infrastructure/analytics/LocalAnalytics.ts`). No analytics SDK.
- Sharing is user-initiated through the Android share sheet; Google's guidance excludes user-initiated sharing where the user chooses the recipient.
- The `expo-updates` request to `u.expo.dev` carries app version, platform, runtime version and channel (technical update metadata, no personal data from the app). It is disclosed in the privacy policy.
- No camera, photos, location, contacts, microphone or other personal data APIs are used.

## Government apps / Financial features / Health / News

- Government app: No
- Financial features: **My app doesn't provide any financial features**
- Health apps: **My app does not have any health features** (none of the listed categories)
- News app: No

## Other declarations

- COVID-19 contact tracing/status: not applicable / No
- Advertising ID: **No**, the app does not use the advertising ID (no ads or analytics SDK). If Play flags `com.google.android.gms.permission.AD_ID` in the manifest, the build must block it before answering.
- Data deletion URL: not required (no data collected).

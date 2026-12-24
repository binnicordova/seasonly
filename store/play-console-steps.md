# Play Console: founder steps for the first Seasonly release

The release agent has no access to your Play Console (no browser session, no service-account key), so the first release is these clicks. All copy is in [`listing.md`](listing.md) and [`app-content.md`](app-content.md). Time: about 30–40 minutes.

You need: the production `.aab` from EAS (link in the AIN-41 task, or **expo.dev → llaapp → seasonly → Builds → latest production → Download**), and the graphics in `store/graphics/`.

## 1. Create the app

1. Open https://play.google.com/console → **Create app**.
2. App name `Seasonly: Color Season Quiz`, default language **English (United States)**, **App**, **Free**.
3. Tick both declarations (Developer Program Policies, US export laws) → **Create app**.

## 2. Check whether production access needs a closed test first

On the app's **Dashboard**, look at the top section:

- If it shows **"Apply for production"** with a requirement to **run a closed test with at least 12 testers for 14 days**, your account is a personal account created after Nov 2023. Go to step 6B.
- If it shows **"Release your app" / "Create a new release" under Production** with no such requirement, go to step 6A.

## 3. App content (Policy and programs → App content)

Fill each card with the answers in `app-content.md`: Privacy policy, App access, Ads, Content rating, Target audience, Data safety, Government apps, Financial features, Health, Advertising ID. Each card has a **Save**/**Submit** button; content rating ends with **Submit** to get the IARC rating.

## 4. Store settings (Grow users → Store presence → Store settings)

Category **Lifestyle**, tags (optional), contact email `llaapp.solutions@gmail.com`, website. **Save**.

## 5. Main store listing (Grow users → Store presence → Main store listing)

1. Paste name, short description and full description from `listing.md`.
2. **App icon** → upload `store/graphics/icon-512.png`.
3. **Feature graphic** → upload `store/graphics/feature-graphic-1024x500.png`.
4. **Phone screenshots** → upload `store/graphics/screenshots/phone-01.png` to `phone-05.png` in this order: onboarding, quiz, result, palette, share card. If they land out of order, drag them back into place.
5. Leave tablet and Chromebook screenshots empty; they're optional for this phone-first app.
6. **Save**.

## 6A. Production release (no closed-test requirement)

1. **Test and release → Production → Countries/regions** → **Add countries/regions** → select all (or your choice) → **Save**.
2. **Production → Create new release**. If asked about **Play App Signing**, keep **"Let Google manage and protect your app signing key"** (recommended) → Continue.
3. Upload the `.aab`. The release name fills in as `<versionCode> (1.0.0)`, for example `4 (1.0.0)`. Release notes: `First release of Seasonly.`
4. **Next** → fix any errors shown → **Save** → **Go to Publishing overview** → **Send changes for review**.

## 6B. Closed test first (personal accounts)

1. **Test and release → Testing → Closed testing → Create track** (or use the default "Closed testing - Alpha").
2. **Testers** tab → **Create email list** → add at least **12** testers' Google-account emails (friends/family who will keep it installed) → **Save**. Copy the **opt-in link** and send it to them; each tester must accept and install.
3. **Create new release** → upload the `.aab` → release notes → **Save** → **Send changes for review**.
4. After **14 days** with ≥12 opted-in testers, Dashboard → **Apply for production** and answer the questions about the test. When approved, do step 6A.

## 7. After the first upload (lets the agent automate future releases)

Expo requires the first upload to be manual. To let `eas submit` handle later store builds (native changes only; most updates go over the air):

1. Google Cloud console → create a service account with **no** roles → **Keys → Add key → JSON** (keep the file private).
2. Play Console → **Users and permissions → Invite new users** → paste the service-account email → **App permissions: Seasonly** → grant **Release apps to testing tracks** and **Release to production** → **Invite user**.
3. expo.dev → llaapp → seasonly → **Credentials → Android → com.appbuilding.seasonly → Google Service Account Key → Upload** the JSON. Then delete the local file. Never commit or paste it anywhere.

## 8. GitHub secret for OTA automation

GitHub → `binnicordova/seasonly` → **Settings → Secrets and variables → Actions → New repository secret** → name `EXPO_TOKEN`, value from expo.dev → **Account settings → Access tokens → Create token** (name `github-actions-seasonly`). See `docs/release.md`.

# Store graphics and app icon

The Seasonly mark is a fanned paint-chip deck: four chips for the four season families, on the brand coral `#D9624F` (`colors.primary`). It is meant to read as "a palette to shop with" and still work at 16 px and in one colour.

| File                           | Spec                           | Use                           |
| ------------------------------ | ------------------------------ | ----------------------------- |
| `icon-512.png`                 | 512×512, 32-bit PNG            | Google Play hi-res icon       |
| `feature-graphic-1024x500.png` | 1024×500, 24-bit PNG, no alpha | Google Play feature graphic   |
| `screenshots/phone-01…05.png`  | 1080×1920 (9:16), 24-bit PNG   | Google Play phone screenshots |

App icon files live in `assets/` (`icon.png` 1024, `android-icon-foreground.png` 512 with the artwork inside the central 66% safe zone, `android-icon-background.png` 512 solid coral, `android-icon-monochrome.png` 432, `splash-icon.png` 1024, `favicon.png` 48). `android.adaptiveIcon.backgroundColor` in `app.json` is `#D9624F` to match.

## Screenshots

These are real captures of the app running in Expo Go on the `Seasonly_Pixel_API35` emulator (Android 15, 1080×2400; status bar in demo mode), framed with one caption each:

1. Onboarding: "Your colour season in about a minute"
2. Quiz (question 6 of 10): "Answer 10 quick questions"
3. Result (Bright Winter): "Meet your colour season"
4. Palette: "Get a palette to shop with"
5. Share card in the Android share sheet: "Share your card with friends"

The captions only describe what the app actually does: a 10-question quiz, 12 seasons, no account, no photo upload. They make no AI or photo-analysis claims.

## Sources

`source/*.svg` are the vector masters. `source/mark.py` regenerates them (`python3 mark.py`, which writes into the current folder). Render them to PNG at the sizes above.

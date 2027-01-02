# Store graphics and app icon

The Seasonly mark (v2, AIN-220) is four leaf-cut colour chips, one per season family, on cream `#FFF7EC`. See `docs/brand.md`.

| File                           | Spec                           | Use                           |
| ------------------------------ | ------------------------------ | ----------------------------- |
| `icon-512.png`                 | 512×512 PNG                    | Google Play hi-res icon       |
| `feature-graphic-1024x500.png` | 1024×500, 24-bit PNG, no alpha | Google Play feature graphic   |
| `screenshots/phone-01…04.png`  | 1080×1920 (9:16), 24-bit PNG   | Google Play phone screenshots |

App icon files live in `assets/` (`icon.png` 1024, `android-icon-foreground.png` 512 with the mark inside the central safe zone, `android-icon-background.png` solid cream, `android-icon-monochrome.png` 432, `splash-icon.png` 1024, `favicon.png` 48). `android.adaptiveIcon.backgroundColor` in `app.json` is `#FFF7EC`.

## Screenshots

Made with the `app-store-screenshots` editor (style **Warm Editorial**: warm cream and amber suits a fashion/beauty quiz with a coral brand). The phone screens are real captures of the running app (Expo Go, Samsung SM-A266M, v1.0.0 UI) with the notification icons of the test phone painted out. Captions describe only real features:

1. Onboarding: "Find your colour season in minutes."
2. Quiz (question 6 of 10): "Answer a few simple questions."
3. Result (Bright Spring): "Meet your colour season."
4. Palette: "A palette you can shop with."

No AI, photo-analysis or accuracy claims. Images are AI-designed: upload with `gpc listings images sync ... --ai-generated`.

`screenshots-src/` holds the editor project (`app-store-screenshots.json`) and the source captures so later versions can reuse it: copy the skill's `template/`, drop `captures/` into `public/screenshots/seasonly/`, the JSON at the project root and the icon at `public/app-icon.png`, then run the editor and use **Export bundle**.

## Sources

`source/*.svg` are the vector masters. `source/mark.py` regenerates them (`python3 mark.py` in that folder). Render them to PNG at the sizes above.

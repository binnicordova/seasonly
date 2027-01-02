# Seasonly brand guidelines (v2, AIN-220)

## The mark

Four leaf-cut colour chips in a 2×2 grid, one per season family (spring, summer, autumn, winter). Each chip is both a paint swatch ("a palette to shop with") and a leaf ("seasons"). One idea, no text, readable at 16 px and in one colour.

**Why this concept** (picked over a four-quadrant "season wheel", which reads as a generic colour-wheel or lifebuoy, and an "S" ribbon, which is a generic initial): it is the only one of the three that carries both the product (colour swatches) and the name (seasons) and is not a stock shape. Concept sheet and reasoning were produced with the `logo-design` flow.

Masters: `store/graphics/source/*.svg` (regenerate with `python3 mark.py`, then render PNGs with `logo-design/scripts/render_png.py`).

| File                                                                | Use                                                                                                                                        |
| ------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| `logo.svg`                                                          | Transparent master symbol                                                                                                                  |
| `icon.svg`                                                          | App / Play icon (cream tile, mark at 72% width)                                                                                            |
| `android-icon-foreground.svg`, `-background.svg`, `-monochrome.svg` | Adaptive icon layers; mark sits at ~50% of the canvas, inside the 66% safe zone. Monochrome is a single-colour silhouette for themed icons |
| `splash-icon.svg`                                                   | Splash mark                                                                                                                                |

## Colour

| Role                                            | Hex       |
| ----------------------------------------------- | --------- |
| Spring                                          | `#8DBE4F` |
| Summer                                          | `#E88BA3` |
| Autumn (brand coral, = in-app `colors.primary`) | `#D9624F` |
| Winter                                          | `#2F4B6B` |
| Icon background / cream                         | `#FFF7EC` |
| Ink (text on cream)                             | `#2A2230` |

The marks sit on cream, never on a busy or coloured background. One-colour use: all four chips in `#2A2230` or white on a dark fill.

## Clear space and size

- Clear space: at least the width of one chip gap ×2 (about 1/8 of the symbol width) on every side.
- Minimum size: 16 px symbol-only. Below 24 px use the one-colour version.
- Adaptive icon: keep the mark inside the centre 66% circle.

## Don't

- Recolour chips to non-season colours, rotate, outline, add gradients or shadows, or stretch.
- Put the mark on coloured backgrounds that match a chip colour.
- Use it with claims the app can't back up (e.g. "AI accuracy").

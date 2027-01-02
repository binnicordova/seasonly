/**
 * Design tokens: the single source of colours, spacing, radii, type and shadows.
 * Components must not hard-code these values. Per-season colours (tint, accent,
 * swatches) come from the domain season data and are passed in as props.
 */
import { StyleSheet, type TextStyle } from 'react-native';

export const colors = {
  bg: '#FFFBF7',
  text: '#1E1B18',
  textSoft: '#3D3833',
  muted: '#6F6863',
  border: '#ECE4DC',
  card: '#FFFFFF',
  cardTranslucent: '#FFFFFFCC',
  highlight: '#FFF1EC',
  primary: '#D9624F',
  primaryText: '#FFFFFF',
  swatchBorder: 'rgba(0,0,0,0.12)',
  shadow: '#000',
  /** Dims the screen behind a bottom sheet. */
  scrim: 'rgba(0,0,0,0.35)',
};

export const space = { xxs: 2, xs: 4, tight: 6, sm: 8, md: 16, option: 18, ml: 20, lg: 24, xl: 32, xxl: 64 };

export const gap = { sm: 8, md: 10, lg: 12 };

export const radius = { xs: 3, sm: 10, card: 12, md: 16, xl: 20, lg: 24, pill: 999 };

export const hairline = StyleSheet.hairlineWidth;
export const borderWidth = { thin: 1, regular: 1.5, thick: 2 };

export const fontSize = {
  xxs: 11,
  xs: 12,
  sm: 13,
  body2: 14,
  body: 15,
  md: 16,
  lg: 17,
  xl: 18,
  h4: 22,
  h3: 26,
  icon: 30,
  h2: 32,
  h1: 34,
  display: 36,
  hero: 40,
};

const weight = { semibold: '600', bold: '700', heavy: '800' } as const satisfies Record<
  string,
  TextStyle['fontWeight']
>;
export const fontWeight = weight;

/** Named text styles used by the Text atom. */
export const typography = {
  hero: { fontSize: fontSize.hero, fontWeight: weight.heavy },
  display: { fontSize: fontSize.display, fontWeight: weight.heavy },
  title: { fontSize: fontSize.h1, fontWeight: weight.heavy },
  headline: { fontSize: fontSize.h2, fontWeight: weight.heavy },
  question: { fontSize: fontSize.h3, fontWeight: weight.heavy },
  heading: { fontSize: fontSize.h4, fontWeight: weight.heavy },
  section: { fontSize: fontSize.xl, fontWeight: weight.heavy },
  label: { fontSize: fontSize.lg, fontWeight: weight.bold },
  labelStrong: { fontSize: fontSize.lg, fontWeight: weight.heavy },
  price: { fontSize: fontSize.md, fontWeight: weight.bold },
  button: { fontSize: fontSize.lg, fontWeight: weight.bold },
  option: { fontSize: fontSize.lg, fontWeight: weight.semibold },
  subtitle: { fontSize: fontSize.xl },
  lead: { fontSize: fontSize.md },
  leadRelaxed: { fontSize: fontSize.md, lineHeight: 23 },
  leadSnug: { fontSize: fontSize.md, lineHeight: 22 },
  body: { fontSize: fontSize.body },
  bodyStrong: { fontSize: fontSize.body, fontWeight: weight.semibold },
  bodyRelaxed: { fontSize: fontSize.body, lineHeight: 21 },
  bodySmall: { fontSize: fontSize.body2 },
  caption: { fontSize: fontSize.sm },
  captionStrong: { fontSize: fontSize.sm, fontWeight: weight.semibold },
  tiny: { fontSize: fontSize.xxs },
  overline: { fontSize: fontSize.body, fontWeight: weight.bold, letterSpacing: 1.5, textTransform: 'uppercase' },
  kicker: { fontSize: fontSize.xs, fontWeight: weight.bold, letterSpacing: 2 },
  brand: { fontSize: fontSize.md, fontWeight: weight.heavy, letterSpacing: 3, textTransform: 'uppercase' },
  icon: { fontSize: fontSize.icon },
  iconSmall: { fontSize: fontSize.h4 },
} as const satisfies Record<string, TextStyle>;

export type TypographyVariant = keyof typeof typography;

export const shadows = {
  card: {
    shadowColor: colors.shadow,
    shadowOpacity: 0.08,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 6 },
    elevation: 3,
  },
};

/** Minimum touch height for primary actions. */
export const sizes = {
  buttonHeight: 52,
  /** Smallest tap target (iOS HIG 44pt; Android asks for 48dp, which buttons and options exceed). */
  minTouch: 44,
  progressTrack: 6,
  onboardingDot: 40,
  onboardingDots: 200,
  shareCard: 320,
  shareCardGrid: 272,
  shareSwatch: 59,
  swatch: 64,
  swatchLarge: 66,
  swatchSmall: 56,
  /** Off-screen x offset for views rendered only for image capture. */
  offscreen: -2000,
};

/** Extra space for pressable text links. */
export const hitSlop = 12;

export const opacity = { disabled: 0.4, pressed: 0.8, pressedSoft: 0.85 };

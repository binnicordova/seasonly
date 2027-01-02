// When the one automatic Extras bottom sheet may open (revenue plan, AIN-202): only after the user has seen their
// result AND has shared it or opened "My palette" a second time; at most once every `cooldownDays`, 3 times in total;
// never again after it was closed twice (then only the always-visible card remains). Pure: time is passed in.

export interface OfferSheetState {
  /** How many times the sheet opened by itself. */
  autoShown: number;
  lastAutoShownAt: number | null;
  /** How many times the user closed the automatic sheet without buying. */
  closes: number;
  /** How many times "My palette" was opened. */
  paletteOpens: number;
  /** The user shared their result at least once. */
  shared: boolean;
}

export const INITIAL_OFFER_SHEET: OfferSheetState = {
  autoShown: 0,
  lastAutoShownAt: null,
  closes: 0,
  paletteOpens: 0,
  shared: false,
};

export const MAX_AUTO_SHOWS = 3;
export const MAX_CLOSES = 2;
const DAY_MS = 24 * 60 * 60 * 1000;

export interface AutoShowInput {
  state: OfferSheetState;
  now: number;
  /** `extras_sheet_enabled`. */
  enabled: boolean;
  /** `extras_sheet_cooldown_days`. */
  cooldownDays: number;
  /** The user has a season result (so they've seen the free value). */
  hasResult: boolean;
  /** The offer can be bought here: store open, product priced, not owned. */
  offerAvailable: boolean;
}

export function shouldAutoShow(i: AutoShowInput): boolean {
  const { state } = i;
  if (!i.enabled || !i.hasResult || !i.offerAvailable) return false;
  if (!(state.shared || state.paletteOpens >= 2)) return false;
  if (state.autoShown >= MAX_AUTO_SHOWS || state.closes >= MAX_CLOSES) return false;
  const cooldown = Math.max(0, i.cooldownDays) * DAY_MS;
  return state.lastAutoShownAt === null || i.now - state.lastAutoShownAt >= cooldown;
}

export const recordPaletteOpen = (s: OfferSheetState): OfferSheetState => ({ ...s, paletteOpens: s.paletteOpens + 1 });
export const recordShare = (s: OfferSheetState): OfferSheetState => (s.shared ? s : { ...s, shared: true });
export const recordAutoShown = (s: OfferSheetState, now: number): OfferSheetState => ({
  ...s,
  autoShown: s.autoShown + 1,
  lastAutoShownAt: now,
});
export const recordClose = (s: OfferSheetState): OfferSheetState => ({ ...s, closes: s.closes + 1 });

const count = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) && v >= 0 ? Math.floor(v) : 0);

/** Reads a saved value defensively; anything corrupt starts fresh. */
export function parseOfferSheetState(raw: string | null): OfferSheetState {
  if (!raw) return INITIAL_OFFER_SHEET;
  try {
    const v = JSON.parse(raw) as Record<string, unknown> | null;
    if (!v || typeof v !== 'object') return INITIAL_OFFER_SHEET;
    return {
      autoShown: count(v.autoShown),
      lastAutoShownAt:
        typeof v.lastAutoShownAt === 'number' && Number.isFinite(v.lastAutoShownAt) ? v.lastAutoShownAt : null,
      closes: count(v.closes),
      paletteOpens: count(v.paletteOpens),
      shared: v.shared === true,
    };
  } catch {
    return INITIAL_OFFER_SHEET;
  }
}

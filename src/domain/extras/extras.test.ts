import { SEASON_IDS } from '../season/seasonId';
import { getSeason } from '../season/seasons';
import { EXTENDED_PALETTE_SIZE, extendedPalette } from './extendedPalette';
import {
  INITIAL_OFFER_SHEET,
  parseOfferSheetState,
  recordAutoShown,
  recordClose,
  recordPaletteOpen,
  recordShare,
  shouldAutoShow,
  type AutoShowInput,
} from './offerSheet';

const DAY = 24 * 60 * 60 * 1000;

describe('extendedPalette', () => {
  it.each(SEASON_IDS)('%s has 18 distinct wearable colours and a longer avoid list', (id) => {
    const season = getSeason(id)!;
    const p = extendedPalette(season);
    expect(p.all).toHaveLength(EXTENDED_PALETTE_SIZE);
    expect(new Set(p.all.map((s) => s.hex.toUpperCase())).size).toBe(EXTENDED_PALETTE_SIZE);
    for (const s of p.all) expect(s.hex).toMatch(/^#[0-9A-F]{6}$/i);
    expect(p.accents).toHaveLength(4);
    expect(p.neutrals).toHaveLength(4);
    expect(p.avoid.length).toBe(season.avoid.length + 2);
    const wear = new Set(p.all.map((s) => s.hex.toUpperCase()));
    for (const s of p.avoid) expect(wear.has(s.hex.toUpperCase())).toBe(false);
  });
});

describe('shouldAutoShow', () => {
  const base: AutoShowInput = {
    state: { ...INITIAL_OFFER_SHEET, paletteOpens: 2 },
    now: 10 * DAY,
    enabled: true,
    cooldownDays: 3,
    hasResult: true,
    offerAvailable: true,
  };

  it('waits for a share or a second palette open', () => {
    expect(shouldAutoShow({ ...base, state: recordPaletteOpen(INITIAL_OFFER_SHEET) })).toBe(false);
    expect(shouldAutoShow({ ...base, state: recordShare(recordPaletteOpen(INITIAL_OFFER_SHEET)) })).toBe(true);
    expect(shouldAutoShow(base)).toBe(true);
  });

  it('never shows without a result, when switched off, or when the offer is not buyable', () => {
    expect(shouldAutoShow({ ...base, hasResult: false })).toBe(false);
    expect(shouldAutoShow({ ...base, enabled: false })).toBe(false);
    expect(shouldAutoShow({ ...base, offerAvailable: false })).toBe(false);
  });

  it('respects the cooldown and the 3-show cap', () => {
    let state = recordAutoShown(base.state, base.now);
    expect(shouldAutoShow({ ...base, state, now: base.now + 2 * DAY })).toBe(false);
    expect(shouldAutoShow({ ...base, state, now: base.now + 3 * DAY })).toBe(true);
    state = recordAutoShown(recordAutoShown(state, base.now + 3 * DAY), base.now + 6 * DAY);
    expect(shouldAutoShow({ ...base, state, now: base.now + 30 * DAY })).toBe(false);
  });

  it('stops after two closes', () => {
    const state = recordClose(recordClose(base.state));
    expect(shouldAutoShow({ ...base, state })).toBe(false);
  });

  it('parses saved state defensively', () => {
    expect(parseOfferSheetState(JSON.stringify(recordShare(base.state)))).toEqual({ ...base.state, shared: true });
    expect(parseOfferSheetState('{oops')).toEqual(INITIAL_OFFER_SHEET);
    expect(parseOfferSheetState(JSON.stringify({ autoShown: -1, closes: 'x' }))).toEqual(INITIAL_OFFER_SHEET);
  });
});

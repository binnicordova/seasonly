// Seasonly Extras content: the extended palette (v1.1.0, AIN-201). Static, on-device, derived from the 12 season
// palettes. 18 colours per season (the revenue plan asked for 24 "if the data has them"; it has 8 best colours per
// season, so the extended palette is 8 best + 6 derived shades + 4 hand-picked neutrals = 18).
import type { SeasonId } from '../season/seasonId';
import type { Season, Swatch } from '../season/seasons';

interface ExtraData {
  /** Four neutrals that suit the season (bases for wardrobe staples). */
  neutrals: Swatch[];
  /** Two more colours to avoid, on top of the free list. */
  avoid: Swatch[];
}

const EXTRAS: Record<SeasonId, ExtraData> = {
  'light-spring': {
    neutrals: [
      { name: 'Warm beige', hex: '#E8D3B0' },
      { name: 'Light camel', hex: '#D4B483' },
      { name: 'Soft khaki', hex: '#C9BE9A' },
      { name: 'Light warm grey', hex: '#CFC6B8' },
    ],
    avoid: [
      { name: 'Deep navy', hex: '#1B2340' },
      { name: 'Dark brown', hex: '#4A2C1D' },
    ],
  },
  'true-spring': {
    neutrals: [
      { name: 'Warm ivory', hex: '#FBF0D9' },
      { name: 'Golden beige', hex: '#DDBB8A' },
      { name: 'Warm taupe', hex: '#A88B6A' },
      { name: 'Golden brown', hex: '#996515' },
    ],
    avoid: [
      { name: 'Cool pastel pink', hex: '#F4C2D7' },
      { name: 'Blue-grey', hex: '#6E7F8D' },
    ],
  },
  'bright-spring': {
    neutrals: [
      { name: 'Clear ivory', hex: '#FFF8E7' },
      { name: 'Warm navy', hex: '#2B3A67' },
      { name: 'Camel', hex: '#C19A6B' },
      { name: 'Warm grey', hex: '#8E8579' },
    ],
    avoid: [
      { name: 'Dusty rose', hex: '#C4A0A0' },
      { name: 'Olive drab', hex: '#6B6B3A' },
    ],
  },
  'light-summer': {
    neutrals: [
      { name: 'Soft white', hex: '#F5F5F0' },
      { name: 'Light taupe grey', hex: '#BDB5AE' },
      { name: 'Rose beige', hex: '#D8BFB5' },
      { name: 'Powder grey-blue', hex: '#A9B8C9' },
    ],
    avoid: [
      { name: 'Orange', hex: '#F28C28' },
      { name: 'Black-brown', hex: '#2B1B12' },
    ],
  },
  'true-summer': {
    neutrals: [
      { name: 'Soft white', hex: '#F2F2EE' },
      { name: 'Cool grey', hex: '#8D949C' },
      { name: 'Greyed navy', hex: '#3E4B66' },
      { name: 'Rose-brown', hex: '#8E6E6A' },
    ],
    avoid: [
      { name: 'Rust', hex: '#B7410E' },
      { name: 'Mustard', hex: '#D4A017' },
    ],
  },
  'soft-summer': {
    neutrals: [
      { name: 'Oyster', hex: '#E3DDD3' },
      { name: 'Mushroom taupe', hex: '#A39689' },
      { name: 'Pewter', hex: '#8A8D91' },
      { name: 'Slate blue-grey', hex: '#5D6D7E' },
    ],
    avoid: [
      { name: 'Bright orange', hex: '#FF7518' },
      { name: 'Optic white', hex: '#FFFFFF' },
    ],
  },
  'soft-autumn': {
    neutrals: [
      { name: 'Oatmeal', hex: '#E6D8C3' },
      { name: 'Khaki', hex: '#B5A77E' },
      { name: 'Warm taupe', hex: '#9C8468' },
      { name: 'Soft brown', hex: '#7A5C43' },
    ],
    avoid: [
      { name: 'Icy blue', hex: '#CFE8F5' },
      { name: 'Magenta', hex: '#D1007A' },
    ],
  },
  'true-autumn': {
    neutrals: [
      { name: 'Cream', hex: '#F3E5C5' },
      { name: 'Caramel', hex: '#B8874F' },
      { name: 'Olive brown', hex: '#6B5A2E' },
      { name: 'Chocolate', hex: '#5A3A22' },
    ],
    avoid: [
      { name: 'Icy pink', hex: '#F7D6E0' },
      { name: 'Cool grey', hex: '#A7ADB4' },
    ],
  },
  'deep-autumn': {
    neutrals: [
      { name: 'Warm cream', hex: '#EFE0C2' },
      { name: 'Dark chocolate', hex: '#3E2416' },
      { name: 'Deep olive', hex: '#4B4A26' },
      { name: 'Bronze brown', hex: '#7A5230' },
    ],
    avoid: [
      { name: 'Pastel lilac', hex: '#D8C8E8' },
      { name: 'Powder blue', hex: '#B0D0E8' },
    ],
  },
  'deep-winter': {
    neutrals: [
      { name: 'Cool silver grey', hex: '#B8BCC2' },
      { name: 'Charcoal', hex: '#333639' },
      { name: 'Black-brown', hex: '#1F1A17' },
      { name: 'Deep navy', hex: '#14213D' },
    ],
    avoid: [
      { name: 'Camel', hex: '#C19A6B' },
      { name: 'Peach', hex: '#FFCBA4' },
    ],
  },
  'true-winter': {
    neutrals: [
      { name: 'Icy grey', hex: '#D9DDE3' },
      { name: 'Black', hex: '#0B0B0B' },
      { name: 'Cool charcoal', hex: '#3A3D42' },
      { name: 'True navy', hex: '#0B1F4B' },
    ],
    avoid: [
      { name: 'Golden brown', hex: '#996515' },
      { name: 'Warm beige', hex: '#D9C3A0' },
    ],
  },
  'bright-winter': {
    neutrals: [
      { name: 'Optic white', hex: '#FAFAFA' },
      { name: 'Black', hex: '#0A0A0A' },
      { name: 'Cool grey', hex: '#7E848C' },
      { name: 'Bright navy', hex: '#1D2E6B' },
    ],
    avoid: [
      { name: 'Dusty taupe', hex: '#A39689' },
      { name: 'Muted olive', hex: '#7D7A52' },
    ],
  },
};

export const EXTENDED_PALETTE_SIZE = 18;
const SHADE_COUNT = 6;

// --- colour maths (HSL), pure -------------------------------------------------------------------------------------

function hexToHsl(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16);
  const r = ((n >> 16) & 255) / 255;
  const g = ((n >> 8) & 255) / 255;
  const b = (n & 255) / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  if (max === min) return [0, 0, l * 100];
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  const h = max === r ? (g - b) / d + (g < b ? 6 : 0) : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [h * 60, s * 100, l * 100];
}

function hslToHex(h: number, s: number, l: number): string {
  const sat = Math.min(100, Math.max(0, s)) / 100;
  const lig = Math.min(100, Math.max(0, l)) / 100;
  const k = (n: number) => (n + h / 30) % 12;
  const a = sat * Math.min(lig, 1 - lig);
  const f = (n: number) => lig - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  const to = (x: number) =>
    Math.round(x * 255)
      .toString(16)
      .padStart(2, '0')
      .toUpperCase();
  return `#${to(f(0))}${to(f(8))}${to(f(4))}`;
}

/** Chroma-ish score used to pick the "best accents": saturated, mid-light colours. */
function vividness(hex: string): number {
  const [, s, l] = hexToHsl(hex);
  return s * (1 - Math.abs(l - 50) / 50);
}

type Shift = { label: string; ds: number; dl: number };

/** Each season's shades move in the direction that keeps them in the season. */
function shiftFor(id: SeasonId): Shift {
  if (id.startsWith('light-')) return { label: 'lighter', ds: -4, dl: 10 };
  if (id.startsWith('deep-')) return { label: 'deeper', ds: 0, dl: -14 };
  if (id.startsWith('bright-')) return { label: 'vivid', ds: 14, dl: -4 };
  if (id.startsWith('soft-')) return { label: 'muted', ds: -16, dl: -2 };
  return { label: 'deeper', ds: 0, dl: -10 };
}

function shade(s: Swatch, shift: Shift): Swatch {
  const [h, sat, l] = hexToHsl(s.hex);
  return { name: `${s.name}, ${shift.label}`, hex: hslToHex(h, sat + shift.ds, l + shift.dl) };
}

export interface ExtendedPalette {
  /** Bases for wardrobe staples. */
  neutrals: Swatch[];
  /** The four most vivid of the season's best colours: statement pieces. */
  accents: Swatch[];
  /** Derived shades of the best colours, nudged the way the season likes. */
  shades: Swatch[];
  /** The free list plus two more. */
  avoid: Swatch[];
  /** Everything to wear, in order: best colours, shades, neutrals (18). */
  all: Swatch[];
}

export function extendedPalette(season: Season): ExtendedPalette {
  const extra = EXTRAS[season.id];
  const shift = shiftFor(season.id);
  const shades = season.best.slice(0, SHADE_COUNT).map((s) => shade(s, shift));
  const accents = [...season.best].sort((a, b) => vividness(b.hex) - vividness(a.hex)).slice(0, 4);
  return {
    neutrals: extra.neutrals,
    accents,
    shades,
    avoid: [...season.avoid, ...extra.avoid],
    all: [...season.best, ...shades, ...extra.neutrals],
  };
}

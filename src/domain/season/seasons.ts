import type { SeasonId } from './seasonId';

export interface Swatch {
  name: string;
  hex: string;
}

export interface Season {
  id: SeasonId;
  name: string;
  family: 'Spring' | 'Summer' | 'Autumn' | 'Winter';
  tagline: string;
  description: string;
  best: Swatch[];
  avoid: Swatch[];
  metals: string;
  /** background tint for cards */
  tint: string;
  /** readable accent for buttons/text on white */
  accent: string;
}

export const SEASONS: Record<SeasonId, Season> = {
  'light-spring': {
    id: 'light-spring',
    name: 'Light Spring',
    family: 'Spring',
    tagline: 'Sunlit, fresh and delicate',
    description:
      'Your colouring is light and warm. Airy, clear pastels with a golden base make your skin glow; heavy darks overpower you.',
    best: [
      { name: 'Peach', hex: '#FFCBA4' },
      { name: 'Light coral', hex: '#F88379' },
      { name: 'Buttercup', hex: '#F7DC6F' },
      { name: 'Mint', hex: '#98E2C6' },
      { name: 'Light aqua', hex: '#8FD8D8' },
      { name: 'Periwinkle', hex: '#A3B4F0' },
      { name: 'Warm pink', hex: '#F7A1B5' },
      { name: 'Ivory', hex: '#FFF4DC' },
    ],
    avoid: [
      { name: 'Black', hex: '#111111' },
      { name: 'Burgundy', hex: '#6D1A36' },
      { name: 'Charcoal', hex: '#36454F' },
    ],
    metals: 'Light gold, rose gold',
    tint: '#FFF6EC',
    accent: '#D9624F',
  },
  'true-spring': {
    id: 'true-spring',
    name: 'True Spring',
    family: 'Spring',
    tagline: 'Golden, warm and joyful',
    description:
      'Warmth is your defining trait. Clear, golden colours like coral, marigold and leaf green bring you to life.',
    best: [
      { name: 'Coral', hex: '#FF7F50' },
      { name: 'Marigold', hex: '#FFB627' },
      { name: 'Leaf green', hex: '#5DBB63' },
      { name: 'Warm turquoise', hex: '#1FB5AC' },
      { name: 'Apricot', hex: '#FBA668' },
      { name: 'Poppy', hex: '#E9473B' },
      { name: 'Camel', hex: '#C69C6D' },
      { name: 'Cream', hex: '#FFF1D0' },
    ],
    avoid: [
      { name: 'Black', hex: '#111111' },
      { name: 'Icy grey', hex: '#D6DCE4' },
      { name: 'Dusty mauve', hex: '#B08A9A' },
    ],
    metals: 'Yellow gold, brass',
    tint: '#FFF3E6',
    accent: '#D9572A',
  },
  'bright-spring': {
    id: 'bright-spring',
    name: 'Bright Spring',
    family: 'Spring',
    tagline: 'Vivid, sparkling and warm',
    description:
      'High contrast with a warm lean. Saturated, clear colours match your natural sparkle; dusty shades dull you.',
    best: [
      { name: 'Hot coral', hex: '#FF5A5F' },
      { name: 'Bright yellow', hex: '#FFD60A' },
      { name: 'Kelly green', hex: '#2DB84B' },
      { name: 'Turquoise', hex: '#00B4C5' },
      { name: 'Warm fuchsia', hex: '#F2367D' },
      { name: 'Clear aqua', hex: '#3DD6D0' },
      { name: 'Bright navy', hex: '#1F3C88' },
      { name: 'Clear white', hex: '#FDFDF8' },
    ],
    avoid: [
      { name: 'Dusty rose', hex: '#C4A0A0' },
      { name: 'Khaki', hex: '#A89F7B' },
      { name: 'Taupe', hex: '#8B7E74' },
    ],
    metals: 'Bright gold, polished silver',
    tint: '#FFF2F3',
    accent: '#E02F55',
  },
  'light-summer': {
    id: 'light-summer',
    name: 'Light Summer',
    family: 'Summer',
    tagline: 'Airy, cool and soft',
    description:
      'Light and cool. Soft pastels with a blue base, like powder blue and lavender, harmonise with your gentle colouring.',
    best: [
      { name: 'Powder blue', hex: '#A7C7E7' },
      { name: 'Lavender', hex: '#C8B6E2' },
      { name: 'Rose pink', hex: '#F2A7BB' },
      { name: 'Seafoam', hex: '#9FD8CB' },
      { name: 'Soft lilac', hex: '#D7BDE2' },
      { name: 'Light periwinkle', hex: '#B4C5F0' },
      { name: 'Dove grey', hex: '#C9CDD3' },
      { name: 'Soft white', hex: '#F7F7F5' },
    ],
    avoid: [
      { name: 'Black', hex: '#111111' },
      { name: 'Orange', hex: '#F28C28' },
      { name: 'Mustard', hex: '#C9A227' },
    ],
    metals: 'Silver, white gold',
    tint: '#F3F5FC',
    accent: '#5A6FB5',
  },
  'true-summer': {
    id: 'true-summer',
    name: 'True Summer',
    family: 'Summer',
    tagline: 'Cool, calm and elegant',
    description:
      'Coolness defines you. Medium, blue-based colours like raspberry, slate blue and soft teal look effortlessly elegant on you.',
    best: [
      { name: 'Raspberry', hex: '#C2456E' },
      { name: 'Slate blue', hex: '#6A7FB5' },
      { name: 'Soft teal', hex: '#4E9A9A' },
      { name: 'Rose', hex: '#D98BA3' },
      { name: 'Cornflower', hex: '#7B9BE0' },
      { name: 'Plum', hex: '#8E4B7E' },
      { name: 'Blue grey', hex: '#7D8A9C' },
      { name: 'Soft navy', hex: '#34477A' },
    ],
    avoid: [
      { name: 'Orange', hex: '#F28C28' },
      { name: 'Camel', hex: '#C69C6D' },
      { name: 'Olive', hex: '#7A7A30' },
    ],
    metals: 'Silver, platinum',
    tint: '#F2F4FA',
    accent: '#4C5FA0',
  },
  'soft-summer': {
    id: 'soft-summer',
    name: 'Soft Summer',
    family: 'Summer',
    tagline: 'Muted, misty and refined',
    description:
      'Soft and cool. Greyed, dusty shades like sage, mauve and smoky blue blend beautifully with your low-contrast colouring.',
    best: [
      { name: 'Dusty rose', hex: '#C4A0A6' },
      { name: 'Mauve', hex: '#A98BA6' },
      { name: 'Sage', hex: '#9CAF9A' },
      { name: 'Smoky blue', hex: '#7E95AD' },
      { name: 'Soft teal', hex: '#6E9C9C' },
      { name: 'Pewter', hex: '#8E9196' },
      { name: 'Rose brown', hex: '#9C7A7A' },
      { name: 'Oyster', hex: '#E5E1DA' },
    ],
    avoid: [
      { name: 'Bright orange', hex: '#FF7A00' },
      { name: 'Black', hex: '#111111' },
      { name: 'Neon yellow', hex: '#E6FF2E' },
    ],
    metals: 'Brushed silver, pewter',
    tint: '#F4F3F4',
    accent: '#7A6A88',
  },
  'soft-autumn': {
    id: 'soft-autumn',
    name: 'Soft Autumn',
    family: 'Autumn',
    tagline: 'Gentle, warm and earthy',
    description:
      'Soft and warm. Muted earth tones like olive, terracotta and warm taupe flatter your blended, low-contrast look.',
    best: [
      { name: 'Olive', hex: '#8A8A55' },
      { name: 'Terracotta', hex: '#C97B5D' },
      { name: 'Warm taupe', hex: '#A68A73' },
      { name: 'Salmon', hex: '#E39B85' },
      { name: 'Moss', hex: '#7D8B5A' },
      { name: 'Soft teal', hex: '#5E8C84' },
      { name: 'Camel', hex: '#C1A07A' },
      { name: 'Oatmeal', hex: '#E8DCC6' },
    ],
    avoid: [
      { name: 'Black', hex: '#111111' },
      { name: 'Hot pink', hex: '#FF1F8E' },
      { name: 'Icy blue', hex: '#CFE8FF' },
    ],
    metals: 'Brushed gold, bronze',
    tint: '#F7F2EA',
    accent: '#A65E43',
  },
  'true-autumn': {
    id: 'true-autumn',
    name: 'True Autumn',
    family: 'Autumn',
    tagline: 'Rich, golden and warm',
    description:
      'Warmth leads, with depth and richness. Spicy, golden colours like rust, mustard and forest green are your power shades.',
    best: [
      { name: 'Rust', hex: '#B7472A' },
      { name: 'Mustard', hex: '#D4A017' },
      { name: 'Forest green', hex: '#3F6B3A' },
      { name: 'Pumpkin', hex: '#E07B39' },
      { name: 'Teal', hex: '#2E7D7A' },
      { name: 'Tomato red', hex: '#D2452D' },
      { name: 'Chocolate', hex: '#5C3A21' },
      { name: 'Cream', hex: '#F5E6C8' },
    ],
    avoid: [
      { name: 'Icy pink', hex: '#F7D6E6' },
      { name: 'Cool grey', hex: '#9AA3AE' },
      { name: 'Fuchsia', hex: '#E0218A' },
    ],
    metals: 'Gold, copper, bronze',
    tint: '#FBF1E6',
    accent: '#B7472A',
  },
  'deep-autumn': {
    id: 'deep-autumn',
    name: 'Deep Autumn',
    family: 'Autumn',
    tagline: 'Deep, warm and luxurious',
    description:
      'Depth is your defining trait, with a warm undertone. Rich, dark colours like aubergine, deep teal and espresso look luxurious on you.',
    best: [
      { name: 'Espresso', hex: '#4B2E20' },
      { name: 'Aubergine', hex: '#5B2A4A' },
      { name: 'Deep teal', hex: '#1F5E5B' },
      { name: 'Burnt orange', hex: '#C1502E' },
      { name: 'Olive', hex: '#5D6532' },
      { name: 'Brick red', hex: '#9C2F25' },
      { name: 'Mustard', hex: '#C99A1E' },
      { name: 'Warm ivory', hex: '#F4E9D4' },
    ],
    avoid: [
      { name: 'Pastel pink', hex: '#F8C8DC' },
      { name: 'Icy blue', hex: '#CFE8FF' },
      { name: 'Silver grey', hex: '#C0C0C0' },
    ],
    metals: 'Antique gold, copper',
    tint: '#F6EEE6',
    accent: '#9C3A22',
  },
  'deep-winter': {
    id: 'deep-winter',
    name: 'Deep Winter',
    family: 'Winter',
    tagline: 'Dark, cool and dramatic',
    description:
      'Deep with a cool undertone. Black, jewel tones and crisp white create the drama your colouring can carry.',
    best: [
      { name: 'Black', hex: '#111111' },
      { name: 'Emerald', hex: '#047857' },
      { name: 'Ruby', hex: '#9B111E' },
      { name: 'Sapphire', hex: '#0F3D91' },
      { name: 'Deep plum', hex: '#4B1D3F' },
      { name: 'Pine', hex: '#0B4F3C' },
      { name: 'Charcoal', hex: '#2F3437' },
      { name: 'Pure white', hex: '#FFFFFF' },
    ],
    avoid: [
      { name: 'Peach', hex: '#FFCBA4' },
      { name: 'Camel', hex: '#C69C6D' },
      { name: 'Dusty pastels', hex: '#D9C8C4' },
    ],
    metals: 'Silver, white gold, gunmetal',
    tint: '#F1F2F5',
    accent: '#0F3D91',
  },
  'true-winter': {
    id: 'true-winter',
    name: 'True Winter',
    family: 'Winter',
    tagline: 'Icy, crisp and bold',
    description:
      'Pure coolness. Blue-based, clear colours like true red, royal blue and icy pink match your crisp colouring.',
    best: [
      { name: 'True red', hex: '#C8102E' },
      { name: 'Royal blue', hex: '#2348C6' },
      { name: 'Emerald', hex: '#009B77' },
      { name: 'Magenta', hex: '#C2185B' },
      { name: 'Icy pink', hex: '#F7D6E6' },
      { name: 'Icy blue', hex: '#D4E8FA' },
      { name: 'Black', hex: '#111111' },
      { name: 'Pure white', hex: '#FFFFFF' },
    ],
    avoid: [
      { name: 'Orange', hex: '#F28C28' },
      { name: 'Camel', hex: '#C69C6D' },
      { name: 'Olive', hex: '#7A7A30' },
    ],
    metals: 'Silver, platinum',
    tint: '#F2F5FB',
    accent: '#2348C6',
  },
  'bright-winter': {
    id: 'bright-winter',
    name: 'Bright Winter',
    family: 'Winter',
    tagline: 'Electric, clear and cool',
    description:
      'High contrast with a cool lean. Electric, saturated colours like fuchsia, cobalt and emerald make you look radiant.',
    best: [
      { name: 'Fuchsia', hex: '#E0218A' },
      { name: 'Cobalt', hex: '#0047AB' },
      { name: 'Emerald', hex: '#00A86B' },
      { name: 'Lemon', hex: '#FFF44F' },
      { name: 'Electric violet', hex: '#7A2BE2' },
      { name: 'Cherry', hex: '#D2042D' },
      { name: 'Black', hex: '#111111' },
      { name: 'Pure white', hex: '#FFFFFF' },
    ],
    avoid: [
      { name: 'Mustard', hex: '#C9A227' },
      { name: 'Rust', hex: '#B7472A' },
      { name: 'Dusty beige', hex: '#CDBBA7' },
    ],
    metals: 'Polished silver, platinum',
    tint: '#F7F1FB',
    accent: '#B0186E',
  },
};

export function getSeason(id: SeasonId): Season {
  return SEASONS[id];
}

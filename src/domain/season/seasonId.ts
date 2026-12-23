/** The 12 colour seasons (classic 12-season colour analysis). */
export type SeasonId =
  | 'light-spring'
  | 'true-spring'
  | 'bright-spring'
  | 'light-summer'
  | 'true-summer'
  | 'soft-summer'
  | 'soft-autumn'
  | 'true-autumn'
  | 'deep-autumn'
  | 'deep-winter'
  | 'true-winter'
  | 'bright-winter';

export const SEASON_IDS: readonly SeasonId[] = [
  'light-spring',
  'true-spring',
  'bright-spring',
  'light-summer',
  'true-summer',
  'soft-summer',
  'soft-autumn',
  'true-autumn',
  'deep-autumn',
  'deep-winter',
  'true-winter',
  'bright-winter',
];

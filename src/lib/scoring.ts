/**
 * Seasonly scoring: quiz definition + pure, deterministic 12-season classifier.
 *
 * Model (classic 12-season colour analysis): every answer nudges three axes
 *   temp    (+ warm  / - cool)
 *   value   (+ light / - deep)
 *   chroma  (+ bright/ - soft)
 * Each axis is normalised to [-1, 1] by the max reachable magnitude on that side,
 * so the axes compete fairly. The axis with the largest |score| is the dominant
 * characteristic; the sign of a second axis picks the season inside that family.
 *
 * This file must stay dependency-free (no React / RN imports) so that
 * `scripts/scoring-check.ts` can run it directly in Node.
 */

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

export interface Weights {
  temp?: number;
  value?: number;
  chroma?: number;
}

export interface QuizOption {
  id: string;
  label: string;
  weights: Weights;
}

export interface QuizQuestion {
  id: string;
  prompt: string;
  hint?: string;
  options: QuizOption[];
}

export const QUESTIONS: readonly QuizQuestion[] = [
  {
    id: 'veins',
    prompt: 'Look at the veins on your inner wrist. What colour are they?',
    hint: 'Check in natural daylight.',
    options: [
      { id: 'green', label: 'Mostly green or olive', weights: { temp: 2 } },
      { id: 'blue', label: 'Mostly blue or purple', weights: { temp: -2 } },
      { id: 'mix', label: 'A mix / hard to tell', weights: {} },
    ],
  },
  {
    id: 'metal',
    prompt: 'Which jewellery flatters you more?',
    options: [
      { id: 'gold', label: 'Gold', weights: { temp: 2 } },
      { id: 'silver', label: 'Silver', weights: { temp: -2 } },
      { id: 'both', label: 'Both look good', weights: {} },
    ],
  },
  {
    id: 'sun',
    prompt: 'How does your skin react to the sun?',
    options: [
      { id: 'burn', label: 'Burns easily, rarely tans', weights: { temp: -1, value: 1 } },
      { id: 'burn-tan', label: 'Burns first, then tans', weights: {} },
      { id: 'tan', label: 'Tans easily to golden', weights: { temp: 1, value: -1 } },
      { id: 'deep', label: 'Rarely burns, my skin is deep', weights: { value: -2 } },
    ],
  },
  {
    id: 'hair',
    prompt: 'What is your natural hair colour?',
    options: [
      { id: 'light', label: 'Light blonde or light ash', weights: { value: 2 } },
      { id: 'medium', label: 'Medium / dark blonde or light brown', weights: { chroma: -1 } },
      { id: 'dark', label: 'Dark brown or black', weights: { value: -2, chroma: 1 } },
      { id: 'red', label: 'Red, copper or auburn', weights: { temp: 2 } },
    ],
  },
  {
    id: 'eyes',
    prompt: 'Which best describes your eyes?',
    options: [
      { id: 'light', label: 'Light blue or grey', weights: { value: 1, temp: -1 } },
      { id: 'clear', label: 'Clear, sparkling blue / green / turquoise', weights: { chroma: 2 } },
      { id: 'soft', label: 'Soft hazel or muted green-brown', weights: { chroma: -2, temp: 1 } },
      { id: 'dark', label: 'Dark brown or near-black', weights: { value: -2, chroma: 1 } },
    ],
  },
  {
    id: 'contrast',
    prompt: 'How much contrast is there between your hair, skin and eyes?',
    options: [
      { id: 'high', label: 'High: they stand apart', weights: { chroma: 2, value: -1 } },
      { id: 'medium', label: 'Medium', weights: {} },
      { id: 'low', label: 'Low: everything blends softly', weights: { chroma: -2, value: 1 } },
    ],
  },
  {
    id: 'white',
    prompt: 'Next to your face, which white looks better?',
    options: [
      { id: 'pure', label: 'Crisp, pure white', weights: { temp: -1, chroma: 1 } },
      { id: 'cream', label: 'Cream or ivory', weights: { temp: 1, chroma: -1 } },
      { id: 'either', label: 'No real difference', weights: {} },
    ],
  },
  {
    id: 'brights',
    prompt: 'Bold, saturated colours (cobalt, hot pink, emerald) on you…',
    options: [
      { id: 'glow', label: 'Make me glow', weights: { chroma: 2 } },
      { id: 'overpower', label: 'Overpower me: muted, dusty shades suit me better', weights: { chroma: -2 } },
      { id: 'some', label: 'Some work, some don’t', weights: {} },
    ],
  },
  {
    id: 'black',
    prompt: 'How do you look in black near your face?',
    options: [
      { id: 'striking', label: 'Striking and sharp', weights: { value: -2, chroma: 1 } },
      { id: 'harsh', label: 'Too harsh, it drains me', weights: { value: 2 } },
      { id: 'okay', label: 'It’s okay', weights: {} },
    ],
  },
  {
    id: 'vibe',
    prompt: 'Friends would describe your natural colouring as…',
    options: [
      { id: 'delicate', label: 'Light and delicate', weights: { value: 2 } },
      { id: 'earthy', label: 'Warm and earthy', weights: { temp: 1, chroma: -1 } },
      { id: 'dramatic', label: 'Dramatic and vivid', weights: { chroma: 1, value: -1 } },
      { id: 'soft', label: 'Soft and gentle', weights: { chroma: -2 } },
    ],
  },
];

/** answers[questionId] = optionId */
export type Answers = Record<string, string>;

export type Axis = 'temp' | 'value' | 'chroma';
const AXES: readonly Axis[] = ['temp', 'value', 'chroma'];

export interface AxisScores {
  temp: number;
  value: number;
  chroma: number;
}

export interface ScoreResult {
  seasonId: SeasonId;
  /** raw sums */
  raw: AxisScores;
  /** normalised to [-1, 1] */
  normalized: AxisScores;
  dominant: Axis;
}

interface AxisRange {
  pos: number;
  neg: number;
}

function computeRanges(questions: readonly QuizQuestion[]): Record<Axis, AxisRange> {
  const ranges: Record<Axis, AxisRange> = {
    temp: { pos: 0, neg: 0 },
    value: { pos: 0, neg: 0 },
    chroma: { pos: 0, neg: 0 },
  };
  for (const q of questions) {
    for (const axis of AXES) {
      let max = 0;
      let min = 0;
      for (const o of q.options) {
        const w = o.weights[axis] ?? 0;
        if (w > max) max = w;
        if (w < min) min = w;
      }
      ranges[axis].pos += max;
      ranges[axis].neg += -min;
    }
  }
  return ranges;
}

const RANGES = computeRanges(QUESTIONS);

function normalize(v: number, r: AxisRange): number {
  if (v > 0) return r.pos === 0 ? 0 : v / r.pos;
  if (v < 0) return r.neg === 0 ? 0 : v / r.neg;
  return 0;
}

/**
 * Pure + deterministic. Unknown / missing answers contribute 0.
 * Tie-breaks (documented in README "Decisions"):
 *   - equal |normalised| → axis order temp > value > chroma
 *   - a score of exactly 0 counts as the positive side (warm / light / bright)
 */
export function scoreQuiz(answers: Answers): ScoreResult {
  const raw: AxisScores = { temp: 0, value: 0, chroma: 0 };
  for (const q of QUESTIONS) {
    const optionId = answers[q.id];
    const option = q.options.find((o) => o.id === optionId);
    if (!option) continue;
    for (const axis of AXES) raw[axis] += option.weights[axis] ?? 0;
  }
  const normalized: AxisScores = {
    temp: normalize(raw.temp, RANGES.temp),
    value: normalize(raw.value, RANGES.value),
    chroma: normalize(raw.chroma, RANGES.chroma),
  };

  let dominant: Axis = 'temp';
  for (const axis of AXES) {
    if (Math.abs(normalized[axis]) > Math.abs(normalized[dominant])) dominant = axis;
  }

  const warm = normalized.temp >= 0;
  const light = normalized.value >= 0;
  const bright = normalized.chroma >= 0;

  let seasonId: SeasonId;
  if (dominant === 'temp') {
    // True seasons: temperature leads, chroma decides.
    if (warm) seasonId = bright ? 'true-spring' : 'true-autumn';
    else seasonId = bright ? 'true-winter' : 'true-summer';
  } else if (dominant === 'value') {
    if (light) seasonId = warm ? 'light-spring' : 'light-summer';
    else seasonId = warm ? 'deep-autumn' : 'deep-winter';
  } else {
    if (bright) seasonId = warm ? 'bright-spring' : 'bright-winter';
    else seasonId = warm ? 'soft-autumn' : 'soft-summer';
  }

  return { seasonId, raw, normalized, dominant };
}

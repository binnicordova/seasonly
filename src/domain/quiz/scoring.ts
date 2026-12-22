/**
 * Seasonly scoring: pure, deterministic 12-season classifier.
 *
 * Each axis is normalised to [-1, 1] by the max reachable magnitude on that side,
 * so the axes compete fairly. The axis with the largest |score| is the dominant
 * characteristic; the sign of a second axis picks the season inside that family.
 *
 * Must stay dependency-free (no React / RN imports). Relative imports keep the `.ts`
 * extension so `scripts/scoring-check.ts` can run this file directly in Node.
 */
import type { SeasonId } from '../season/seasonId.ts';
import { QUESTIONS, type Answers, type QuizQuestion } from './questions.ts';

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

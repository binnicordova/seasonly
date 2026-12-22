import { SEASON_IDS, type SeasonId } from '../season/seasonId';
import { SEASONS, getSeason } from '../season/seasons';
import { QUESTIONS, type Answers } from './questions';
import { createResultRecord } from './result';
import { scoreQuiz } from './scoring';

const BRIGHT_WINTER: Answers = {
  veins: 'green',
  metal: 'silver',
  sun: 'burn',
  hair: 'light',
  eyes: 'light',
  contrast: 'high',
  white: 'pure',
  brights: 'glow',
  black: 'striking',
  vibe: 'delicate',
};

/** Walks every answer combination once and records which seasons it reaches. */
function reachableSeasons(): Set<SeasonId> {
  const seen = new Set<SeasonId>();
  const walk = (i: number, acc: Answers) => {
    if (i === QUESTIONS.length) {
      seen.add(scoreQuiz(acc).seasonId);
      return;
    }
    for (const o of QUESTIONS[i]!.options) walk(i + 1, { ...acc, [QUESTIONS[i]!.id]: o.id });
  };
  walk(0, {});
  return seen;
}

describe('quiz questions', () => {
  test('has 8-10 questions with unique ids and at least two options each', () => {
    expect(QUESTIONS.length).toBeGreaterThanOrEqual(8);
    expect(QUESTIONS.length).toBeLessThanOrEqual(10);
    expect(new Set(QUESTIONS.map((q) => q.id)).size).toBe(QUESTIONS.length);
    for (const q of QUESTIONS) expect(q.options.length).toBeGreaterThanOrEqual(2);
  });
});

describe('scoreQuiz', () => {
  test('is deterministic', () => {
    expect(scoreQuiz(BRIGHT_WINTER)).toEqual(scoreQuiz({ ...BRIGHT_WINTER }));
  });

  test('classifies a known answer set', () => {
    const r = scoreQuiz(BRIGHT_WINTER);
    expect(r.seasonId).toBe('bright-winter');
    expect(r.dominant).toBe('chroma');
  });

  test('empty and unknown answers score 0 and fall back to the documented tie-break', () => {
    const empty = scoreQuiz({});
    expect(empty.raw).toEqual({ temp: 0, value: 0, chroma: 0 });
    // All axes tie at 0 → temp dominates; 0 counts as warm + bright → true-spring.
    expect(empty.seasonId).toBe('true-spring');
    expect(scoreQuiz({ veins: 'nope', unknown: 'x' })).toEqual(empty);
  });

  test('normalised scores stay within [-1, 1]', () => {
    for (const v of Object.values(scoreQuiz(BRIGHT_WINTER).normalized)) {
      expect(Math.abs(v)).toBeLessThanOrEqual(1);
    }
  });

  test('every one of the 12 seasons is reachable', () => {
    expect([...reachableSeasons()].sort()).toEqual([...SEASON_IDS].sort());
  });
});

describe('createResultRecord', () => {
  test('scores the answers and stamps the given time', () => {
    const r = createResultRecord(BRIGHT_WINTER, 1234);
    expect(r).toEqual({
      seasonId: 'bright-winter',
      answers: BRIGHT_WINTER,
      normalized: scoreQuiz(BRIGHT_WINTER).normalized,
      createdAt: 1234,
    });
  });
});

describe('seasons', () => {
  test('every season id has palette data keyed by its own id', () => {
    for (const id of SEASON_IDS) {
      expect(getSeason(id)).toBe(SEASONS[id]);
      expect(SEASONS[id].id).toBe(id);
      expect(SEASONS[id].best.length).toBeGreaterThan(0);
      expect(SEASONS[id].avoid.length).toBeGreaterThan(0);
    }
  });
});

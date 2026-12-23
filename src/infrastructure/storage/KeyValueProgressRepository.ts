import type { KeyValueStore } from '../../application/ports/KeyValueStore';
import type { ProgressRepository } from '../../application/ports/ProgressRepository';
import { INITIAL_PROGRESS, type Progress } from '../../domain/progress/progress';
import type { QuizResultRecord } from '../../domain/quiz/result';
import { SEASON_IDS } from '../../domain/season/seasonId';

const STORAGE_KEY = 'seasonly:app:v1';

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);

function parseScores(v: unknown): QuizResultRecord['normalized'] {
  const o = isObject(v) ? v : {};
  const num = (x: unknown) => (typeof x === 'number' && Number.isFinite(x) ? x : 0);
  return { temp: num(o.temp), value: num(o.value), chroma: num(o.chroma) };
}

/** A stored result is only kept if it names a known season, so screens can always render it. */
function parseResult(v: unknown): QuizResultRecord | null {
  if (!isObject(v) || !SEASON_IDS.includes(v.seasonId as QuizResultRecord['seasonId'])) return null;
  return {
    seasonId: v.seasonId as QuizResultRecord['seasonId'],
    answers: isObject(v.answers) ? (v.answers as QuizResultRecord['answers']) : {},
    normalized: parseScores(v.normalized),
    createdAt: typeof v.createdAt === 'number' ? v.createdAt : 0,
  };
}

/**
 * Reads stored progress. Missing, corrupt or wrongly-shaped JSON falls back to defaults
 * field by field, so a bad write can never crash the app at boot.
 */
export function parseProgress(raw: string | null): Progress {
  if (!raw) return INITIAL_PROGRESS;
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch (e) {
    console.warn('[state] stored progress is not valid JSON; using defaults', e);
    return INITIAL_PROGRESS;
  }
  if (!isObject(data)) return INITIAL_PROGRESS;
  return {
    onboarded: data.onboarded === true,
    result: parseResult(data.result),
    referredBy: typeof data.referredBy === 'string' ? data.referredBy : null,
  };
}

export function createProgressRepository(store: KeyValueStore): ProgressRepository {
  return {
    async load() {
      try {
        return parseProgress(await store.getItem(STORAGE_KEY));
      } catch (e) {
        console.warn('[state] failed to read local state', e);
        return INITIAL_PROGRESS;
      }
    },
    async save(progress) {
      await store.setItem(STORAGE_KEY, JSON.stringify(progress));
    },
  };
}

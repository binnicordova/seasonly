import type { SeasonId } from '../season/seasonId';
import type { Answers } from './questions';
import { scoreQuiz, type AxisScores } from './scoring';

/** A completed quiz, as stored locally and sent to the backend. */
export interface QuizResultRecord {
  seasonId: SeasonId;
  answers: Answers;
  normalized: AxisScores;
  createdAt: number;
}

/** Scores the answers into a result record. `createdAt` is passed in to keep this pure. */
export function createResultRecord(answers: Answers, createdAt: number): QuizResultRecord {
  const scored = scoreQuiz(answers);
  return { seasonId: scored.seasonId, answers, normalized: scored.normalized, createdAt };
}

import type { QuizResultRecord } from '../quiz/result';

/** What the app remembers on this device between launches. */
export interface Progress {
  onboarded: boolean;
  result: QuizResultRecord | null;
  referredBy: string | null;
}

export const INITIAL_PROGRESS: Progress = { onboarded: false, result: null, referredBy: null };

import type { Progress } from '../../domain/progress/progress';
import type { Answers } from '../../domain/quiz/questions';
import { createResultRecord, type QuizResultRecord } from '../../domain/quiz/result';
import type { AppServices } from '../ports/AppServices';
import { background, type Session } from './session';

export async function submitQuiz(
  deps: Pick<AppServices, 'progress' | 'results' | 'analytics' | 'clock'>,
  session: Session,
  answers: Answers,
  durationMs: number,
): Promise<{ progress: Progress; record: QuizResultRecord }> {
  const isRetake = Boolean(session.progress.result);
  const record = createResultRecord(answers, deps.clock.now());
  const progress: Progress = { ...session.progress, onboarded: true, result: record };
  await deps.progress.save(progress);
  deps.analytics.logEvent('quiz_complete', { season: record.seasonId, duration_ms: durationMs, is_retake: isRetake });
  if (session.userId) {
    background(deps.results.saveResult(session.userId, record), 'saveResult');
    background(deps.results.saveProfile(session.userId, { latestSeasonId: record.seasonId }), 'saveProfile');
  }
  return { progress, record };
}

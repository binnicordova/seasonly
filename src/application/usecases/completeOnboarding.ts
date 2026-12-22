import type { Progress } from '../../domain/progress/progress';
import type { AppServices } from '../ports/AppServices';
import { background, type Session } from './session';

export async function completeOnboarding(
  deps: Pick<AppServices, 'progress' | 'results' | 'clock'>,
  session: Session,
): Promise<Progress> {
  const next: Progress = { ...session.progress, onboarded: true };
  await deps.progress.save(next);
  if (session.userId) {
    background(deps.results.saveProfile(session.userId, { onboardedAt: deps.clock.now() }), 'saveProfile');
  }
  return next;
}

import type { Progress } from '../../domain/progress/progress';
import { isSelfReferral } from '../../domain/referral/referral';
import type { AppServices } from '../ports/AppServices';
import { background, type Session } from './session';

/**
 * First touch wins: only the first inviter is stored, in progress and in the referral
 * history/profile. Later referral links never overwrite it. Self-referrals are ignored.
 */
export async function recordReferral(
  deps: Pick<AppServices, 'progress' | 'results' | 'clock'>,
  session: Session,
  refCode: string,
  inviterSeason?: string,
): Promise<Progress> {
  if (isSelfReferral(refCode, session.userId)) return session.progress;
  if (session.progress.referredBy) return session.progress;

  const progress: Progress = { ...session.progress, referredBy: refCode };
  await deps.progress.save(progress);
  if (session.userId) {
    background(
      deps.results.saveReferral(session.userId, { refCode, inviterSeason, openedAt: deps.clock.now() }),
      'saveReferral',
    );
    background(deps.results.saveProfile(session.userId, { referredBy: refCode }), 'saveProfile');
  }
  return progress;
}

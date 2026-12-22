import type { Progress } from '../../domain/progress/progress';
import { isSelfReferral } from '../../domain/referral/referral';
import type { AppServices } from '../ports/AppServices';
import { background, type Session } from './session';

/** Remembers the first inviter locally and reports every referral open. Self-referrals are ignored. */
export async function recordReferral(
  deps: Pick<AppServices, 'progress' | 'results' | 'clock'>,
  session: Session,
  refCode: string,
  inviterSeason?: string,
): Promise<Progress> {
  if (isSelfReferral(refCode, session.userId)) return session.progress;
  let progress = session.progress;
  if (!progress.referredBy) {
    progress = { ...progress, referredBy: refCode };
    await deps.progress.save(progress);
  }
  if (session.userId) {
    background(
      deps.results.saveReferral(session.userId, { refCode, inviterSeason, openedAt: deps.clock.now() }),
      'saveReferral',
    );
    background(deps.results.saveProfile(session.userId, { referredBy: refCode }), 'saveProfile');
  }
  return progress;
}

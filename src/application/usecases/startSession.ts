import type { AppServices } from '../ports/AppServices';
import type { Session } from './session';

/** Boot: load local progress and the anonymous user id. Never throws, so the app always starts. */
export async function startSession(deps: Pick<AppServices, 'progress' | 'identity' | 'analytics'>): Promise<Session> {
  const progress = await deps.progress.load();
  let userId: string | null = null;
  try {
    userId = await deps.identity.getUserId();
    deps.analytics.setUserId(userId);
  } catch (e) {
    console.warn('[auth] anonymous sign-in failed; continuing offline', e);
  }
  return { progress, userId };
}

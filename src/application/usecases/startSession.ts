import type { AppServices } from '../ports/AppServices';
import { getOrCreateUserId } from './getOrCreateUserId';
import type { Session } from './session';

/** Boot: load local progress and the local user id. Never throws, so the app always starts. */
export async function startSession(
  deps: Pick<AppServices, 'progress' | 'identity' | 'ids' | 'analytics'>,
): Promise<Session> {
  const progress = await deps.progress.load();
  let userId: string | null = null;
  try {
    userId = await getOrCreateUserId(deps);
    deps.analytics.setUserId(userId);
  } catch (e) {
    console.warn('[identity] could not read or save the local id; continuing without one', e);
  }
  return { progress, userId };
}

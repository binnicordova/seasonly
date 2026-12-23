import type { AppServices } from '../ports/AppServices';

/**
 * Local identity, no login: the first launch generates a UUID and saves it; every later
 * launch reuses the saved one.
 */
export async function getOrCreateUserId(deps: Pick<AppServices, 'identity' | 'ids'>): Promise<string> {
  const existing = await deps.identity.load();
  if (existing) return existing;
  const userId = deps.ids.randomUUID();
  await deps.identity.save(userId);
  return userId;
}

import type { IdentityStore } from '../../application/ports/IdentityStore';
import type { KeyValueStore } from '../../application/ports/KeyValueStore';

/** Same key as before AIN-20, so an existing install keeps its id (and its share links' ref code). */
export const IDENTITY_KEY = 'seasonly:uid';

export function createKeyValueIdentityStore(store: KeyValueStore): IdentityStore {
  return {
    load: () => store.getItem(IDENTITY_KEY),
    save: (userId) => store.setItem(IDENTITY_KEY, userId),
  };
}

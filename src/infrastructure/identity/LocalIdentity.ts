import type { KeyValueStore } from '../../application/ports/KeyValueStore';
import type { UserIdentity } from '../../application/ports/UserIdentity';

const KEY_UID = 'seasonly:uid';

function randomId(): string {
  const chars = 'abcdefghijklmnopqrstuvwxyz0123456789';
  let out = 'local_';
  for (let i = 0; i < 20; i++) out += chars[Math.floor(Math.random() * chars.length)];
  return out;
}

/** Anonymous id generated once and kept on the device. */
export function createLocalIdentity(store: KeyValueStore): UserIdentity {
  return {
    async getUserId() {
      const existing = await store.getItem(KEY_UID);
      if (existing) return existing;
      const id = randomId();
      await store.setItem(KEY_UID, id);
      return id;
    },
  };
}

/** Local mock backend: results, profile, referrals and waitlist kept in a key-value store. */
import type { KeyValueStore } from '../../application/ports/KeyValueStore';
import type { ResultRepository } from '../../application/ports/ResultRepository';

const k = (userId: string, name: string) => `seasonly:db:${userId}:${name}`;

export function createLocalResultRepository(store: KeyValueStore): ResultRepository {
  async function appendList(key: string, item: unknown): Promise<void> {
    const raw = await store.getItem(key);
    const list: unknown[] = raw ? (JSON.parse(raw) as unknown[]) : [];
    list.push(item);
    await store.setItem(key, JSON.stringify(list.slice(-50)));
  }

  return {
    async saveResult(userId, result) {
      await appendList(k(userId, 'results'), result);
    },
    async saveProfile(userId, profile) {
      const raw = await store.getItem(k(userId, 'profile'));
      const prev = raw ? (JSON.parse(raw) as object) : {};
      await store.setItem(k(userId, 'profile'), JSON.stringify({ ...prev, ...profile }));
    },
    async saveReferral(userId, referral) {
      await appendList(k(userId, 'referrals'), referral);
    },
    async saveWaitlistIntent(userId, intent) {
      await appendList(k(userId, 'waitlist'), intent);
    },
  };
}

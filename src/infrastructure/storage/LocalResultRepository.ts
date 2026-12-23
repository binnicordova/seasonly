/** On-device result history, profile and referrals, kept in a key-value store (AsyncStorage). */
import type { KeyValueStore } from '../../application/ports/KeyValueStore';
import type { Profile, ReferralRecord, ResultRepository } from '../../application/ports/ResultRepository';
import type { QuizResultRecord } from '../../domain/quiz/result';

const k = (userId: string, name: string) => `seasonly:db:${userId}:${name}`;
const MAX_ITEMS = 50;

export function createLocalResultRepository(store: KeyValueStore): ResultRepository {
  /** Missing, unreadable, corrupt or wrongly-shaped values return `fallback` instead of throwing. */
  async function readJson<T extends object>(key: string, fallback: T): Promise<T> {
    try {
      const raw = await store.getItem(key);
      if (!raw) return fallback;
      const data: unknown = JSON.parse(raw);
      const sameShape = Array.isArray(fallback) === Array.isArray(data) && typeof data === 'object' && data !== null;
      return sameShape ? (data as T) : fallback;
    } catch (e) {
      console.warn(`[db] could not read ${key}; using defaults`, e);
      return fallback;
    }
  }

  async function appendList(key: string, item: unknown): Promise<void> {
    const list = await readJson<unknown[]>(key, []);
    list.push(item);
    await store.setItem(key, JSON.stringify(list.slice(-MAX_ITEMS)));
  }

  return {
    async saveResult(userId, result) {
      await appendList(k(userId, 'results'), result);
    },
    listResults: (userId) => readJson<QuizResultRecord[]>(k(userId, 'results'), []),
    async saveProfile(userId, profile) {
      const prev = await readJson<Profile>(k(userId, 'profile'), {});
      await store.setItem(k(userId, 'profile'), JSON.stringify({ ...prev, ...profile }));
    },
    loadProfile: (userId) => readJson<Profile>(k(userId, 'profile'), {}),
    async saveReferral(userId, referral) {
      await appendList(k(userId, 'referrals'), referral);
    },
    listReferrals: (userId) => readJson<ReferralRecord[]>(k(userId, 'referrals'), []),
  };
}

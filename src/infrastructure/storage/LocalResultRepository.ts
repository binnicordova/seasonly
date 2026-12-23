/** On-device result history, profile and referrals, kept in a key-value store (AsyncStorage). */
import type { KeyValueStore } from '../../application/ports/KeyValueStore';
import type { Profile, ReferralRecord, ResultRepository } from '../../application/ports/ResultRepository';
import type { QuizResultRecord } from '../../domain/quiz/result';

const k = (userId: string, name: string) => `seasonly:db:${userId}:${name}`;
const MAX_ITEMS = 50;

export function createLocalResultRepository(store: KeyValueStore): ResultRepository {
  async function readJson<T>(key: string, fallback: T): Promise<T> {
    const raw = await store.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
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

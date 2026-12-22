/** Local mock backend: AsyncStorage persistence + console analytics. */
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { AnalyticsService, AuthService, DbService, Services } from './types';

const KEY_UID = 'seasonly:uid';
const k = (userId: string, name: string) => `seasonly:db:${userId}:${name}`;

function randomId(): string {
  const chars = 'abcdefghijklmnopqrstuvwxyz0123456789';
  let out = 'local_';
  for (let i = 0; i < 20; i++) out += chars[Math.floor(Math.random() * chars.length)];
  return out;
}

async function appendList(key: string, item: unknown): Promise<void> {
  const raw = await AsyncStorage.getItem(key);
  const list: unknown[] = raw ? (JSON.parse(raw) as unknown[]) : [];
  list.push(item);
  await AsyncStorage.setItem(key, JSON.stringify(list.slice(-50)));
}

export const localAuth: AuthService = {
  async getUserId() {
    const existing = await AsyncStorage.getItem(KEY_UID);
    if (existing) return existing;
    const id = randomId();
    await AsyncStorage.setItem(KEY_UID, id);
    return id;
  },
};

export const localDb: DbService = {
  async saveResult(userId, result) {
    await appendList(k(userId, 'results'), result);
  },
  async saveProfile(userId, profile) {
    const raw = await AsyncStorage.getItem(k(userId, 'profile'));
    const prev = raw ? (JSON.parse(raw) as object) : {};
    await AsyncStorage.setItem(k(userId, 'profile'), JSON.stringify({ ...prev, ...profile }));
  },
  async saveReferral(userId, referral) {
    await appendList(k(userId, 'referrals'), referral);
  },
  async saveWaitlistIntent(userId, intent) {
    await appendList(k(userId, 'waitlist'), intent);
  },
};

export function createConsoleAnalytics(prefix = '[analytics]'): AnalyticsService {
  let uid: string | undefined;
  return {
    setUserId(userId) {
      uid = userId;
    },
    logEvent(name, params) {
      console.log(prefix, name, JSON.stringify(params), uid ? `uid=${uid}` : '');
    },
  };
}

export function createLocalServices(): Services {
  return { backend: 'local', auth: localAuth, db: localDb, analytics: createConsoleAnalytics() };
}

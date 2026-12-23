/**
 * Local identity and persistence. A "launch" is a fresh set of adapters over the same
 * key-value store, which is what a kill + relaunch looks like to the app.
 */
import type { KeyValueStore } from '../../application/ports/KeyValueStore';
import { getOrCreateUserId } from '../../application/usecases/getOrCreateUserId';
import { startSession } from '../../application/usecases/startSession';
import { INITIAL_PROGRESS, type Progress } from '../../domain/progress/progress';
import { QUESTIONS, type Answers } from '../../domain/quiz/questions';
import { createResultRecord } from '../../domain/quiz/result';
import { createKeyValueIdentityStore, IDENTITY_KEY } from '../identity/KeyValueIdentityStore';
import { createProgressRepository } from './KeyValueProgressRepository';
import { createLocalResultRepository } from './LocalResultRepository';

const UUID_V4 = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

function memoryStore(): KeyValueStore & { data: Map<string, string> } {
  const data = new Map<string, string>();
  return {
    data,
    getItem: async (key) => data.get(key) ?? null,
    setItem: async (key, value) => {
      data.set(key, value);
    },
  };
}

function launch(store: KeyValueStore, randomUUID: () => string = jest.fn(() => 'unused')) {
  return {
    identity: createKeyValueIdentityStore(store),
    ids: { randomUUID },
    progress: createProgressRepository(store),
    results: createLocalResultRepository(store),
    analytics: { setUserId: jest.fn(), logEvent: jest.fn() },
  };
}

describe('local identity (UUID)', () => {
  test('is generated once on first launch and reused on every later launch', async () => {
    const store = memoryStore();
    const gen = jest.fn(() => 'a3c9e0b2-5f1d-4c8e-9b7a-1234567890ab');

    const first = await getOrCreateUserId(launch(store, gen));
    const second = await getOrCreateUserId(launch(store, gen));
    const third = await startSession(launch(store, gen));

    expect(first).toBe('a3c9e0b2-5f1d-4c8e-9b7a-1234567890ab');
    expect(second).toBe(first);
    expect(third.userId).toBe(first);
    expect(gen).toHaveBeenCalledTimes(1);
    expect(store.data.get(IDENTITY_KEY)).toBe(first);
  });

  test('the production generator returns a v4 UUID from expo-crypto', () => {
    jest.isolateModules(() => {
      jest.doMock('expo-crypto', () => ({ randomUUID: () => require('crypto').randomUUID() }));
      const { expoIdGenerator } = require('../identity/ExpoIdGenerator');
      expect(expoIdGenerator.randomUUID()).toMatch(UUID_V4);
    });
  });
});

describe('local persistence round-trip', () => {
  const answers: Answers = Object.fromEntries(QUESTIONS.map((q) => [q.id, q.options[0]!.id]));

  test('progress (onboarding flag, latest result, referral) survives a relaunch', async () => {
    const store = memoryStore();
    const record = createResultRecord(answers, 123);
    const saved: Progress = { onboarded: true, result: record, referredBy: 'ABCD1234' };

    await launch(store).progress.save(saved);
    const session = await startSession(launch(store, () => 'uuid-1'));

    expect(session.progress).toEqual(saved);
  });

  test('quiz history, profile and referrals survive a relaunch', async () => {
    const store = memoryStore();
    const a = createResultRecord(answers, 1);
    const b = createResultRecord(answers, 2);
    const before = launch(store).results;
    await before.saveResult('u1', a);
    await before.saveResult('u1', b);
    await before.saveProfile('u1', { onboardedAt: 1 });
    await before.saveProfile('u1', { latestSeasonId: b.seasonId });
    await before.saveReferral('u1', { refCode: 'ABCD1234', inviterSeason: 'true-winter', openedAt: 3 });

    const after = launch(store).results;
    expect(await after.listResults('u1')).toEqual([a, b]);
    expect(await after.loadProfile('u1')).toEqual({ onboardedAt: 1, latestSeasonId: b.seasonId });
    expect(await after.listReferrals('u1')).toEqual([
      { refCode: 'ABCD1234', inviterSeason: 'true-winter', openedAt: 3 },
    ]);
  });

  test('nothing saved yet loads as a fresh install', async () => {
    const store = memoryStore();
    expect(await launch(store).progress.load()).toEqual(INITIAL_PROGRESS);
    expect(await launch(store).results.listResults('u1')).toEqual([]);
  });
});

describe('corrupt or missing storage falls back to defaults', () => {
  const PROGRESS_KEY = 'seasonly:app:v1';
  beforeEach(() => jest.spyOn(console, 'warn').mockImplementation(() => undefined));
  afterEach(() => jest.restoreAllMocks());

  test.each([
    ['truncated JSON', '{"onboarded":tr'],
    ['not JSON at all', 'undefined'],
    ['JSON null', 'null'],
    ['a number', '42'],
    ['an array', '[1,2,3]'],
    ['a string', '"hello"'],
  ])('progress stored as %s loads as a fresh install', async (_label, raw) => {
    const store = memoryStore();
    store.data.set(PROGRESS_KEY, raw);
    expect(await launch(store).progress.load()).toEqual(INITIAL_PROGRESS);
  });

  test('wrongly-typed fields are reset one by one; valid fields are kept', async () => {
    const store = memoryStore();
    store.data.set(
      PROGRESS_KEY,
      JSON.stringify({ onboarded: 'yes', result: { seasonId: 'not-a-season' }, referredBy: 'ABCD1234' }),
    );
    expect(await launch(store).progress.load()).toEqual({ onboarded: false, result: null, referredBy: 'ABCD1234' });
  });

  test('a stored result for a known season is kept even if other fields are damaged', async () => {
    const store = memoryStore();
    store.data.set(PROGRESS_KEY, JSON.stringify({ onboarded: true, result: { seasonId: 'true-winter', answers: 7 } }));
    const loaded = await launch(store).progress.load();
    expect(loaded.onboarded).toBe(true);
    expect(loaded.result).toEqual({
      seasonId: 'true-winter',
      answers: {},
      normalized: { temp: 0, value: 0, chroma: 0 },
      createdAt: 0,
    });
    expect(loaded.referredBy).toBeNull();
  });

  test('a storage read error loads defaults instead of throwing', async () => {
    const failing: KeyValueStore = {
      getItem: async () => {
        throw new Error('disk I/O');
      },
      setItem: async () => undefined,
    };
    const repos = launch(failing);
    expect(await repos.progress.load()).toEqual(INITIAL_PROGRESS);
    expect(await repos.results.listResults('u1')).toEqual([]);
    expect(await repos.results.loadProfile('u1')).toEqual({});
  });

  test('corrupt history, profile and referrals read as empty, and the next write repairs them', async () => {
    const store = memoryStore();
    store.data.set('seasonly:db:u1:results', '{not json');
    store.data.set('seasonly:db:u1:profile', '[1]');
    store.data.set('seasonly:db:u1:referrals', '{"a":1}');
    const results = launch(store).results;
    expect(await results.listResults('u1')).toEqual([]);
    expect(await results.loadProfile('u1')).toEqual({});
    expect(await results.listReferrals('u1')).toEqual([]);

    const record = createResultRecord(firstAnswers(), 5);
    await results.saveResult('u1', record);
    await results.saveProfile('u1', { onboardedAt: 9 });
    expect(await launch(store).results.listResults('u1')).toEqual([record]);
    expect(await launch(store).results.loadProfile('u1')).toEqual({ onboardedAt: 9 });
  });

  test('a fresh session still starts when the stored progress is corrupt', async () => {
    const store = memoryStore();
    store.data.set(PROGRESS_KEY, '\u0000garbage');
    const session = await startSession(launch(store, () => 'uuid-2'));
    expect(session).toEqual({ progress: INITIAL_PROGRESS, userId: 'uuid-2' });
  });
});

function firstAnswers(): Answers {
  return Object.fromEntries(QUESTIONS.map((q) => [q.id, q.options[0]!.id]));
}

import { INITIAL_PROGRESS } from '../../domain/progress/progress';
import { QUESTIONS, type Answers } from '../../domain/quiz/questions';
import { scoreQuiz } from '../../domain/quiz/scoring';
import { completeOnboarding } from './completeOnboarding';
import { createFakeServices } from './fakes';
import { recordReferral } from './recordReferral';
import { resetProgress } from './resetProgress';
import { inviteFriend, shareResult } from './shareResult';
import { startSession } from './startSession';
import { submitQuiz } from './submitQuiz';

const USER = 'local_user12345678';
const OWN_CODE = '12345678'; // refCodeFromUserId(USER)
const session = { progress: INITIAL_PROGRESS, userId: USER };
const answers: Answers = Object.fromEntries(QUESTIONS.map((q) => [q.id, q.options[0]!.id]));
const flush = () => new Promise((r) => setTimeout(r, 0));

beforeEach(() => jest.spyOn(console, 'warn').mockImplementation(() => undefined));
afterEach(() => jest.restoreAllMocks());

describe('startSession', () => {
  test('loads progress and the user id', async () => {
    const f = createFakeServices();
    await f.services.progress.save({ ...INITIAL_PROGRESS, onboarded: true });
    expect(await startSession(f.services)).toEqual({
      progress: { ...INITIAL_PROGRESS, onboarded: true },
      userId: USER,
    });
  });
  test('continues without an id when the identity store fails', async () => {
    const f = createFakeServices({ userId: null });
    expect(await startSession(f.services)).toEqual({ progress: INITIAL_PROGRESS, userId: null });
  });
});

describe('completeOnboarding', () => {
  test('saves onboarded and writes the profile', async () => {
    const f = createFakeServices({ now: 42 });
    const next = await completeOnboarding(f.services, session);
    expect(next.onboarded).toBe(true);
    expect(f.saved()).toEqual(next);
    expect(f.writes).toEqual([{ method: 'saveProfile', userId: USER, data: { onboardedAt: 42 } }]);
  });
  test('skips remote writes without a user id', async () => {
    const f = createFakeServices();
    await completeOnboarding(f.services, { ...session, userId: null });
    expect(f.writes).toEqual([]);
  });
  test('a failed remote write does not fail the use case', async () => {
    const f = createFakeServices();
    f.services.results.saveProfile = () => Promise.reject(new Error('down'));
    await expect(completeOnboarding(f.services, session)).resolves.toMatchObject({ onboarded: true });
    await flush();
    expect(console.warn).toHaveBeenCalledWith('[db] saveProfile failed', expect.any(Error));
  });
});

describe('submitQuiz', () => {
  test('scores, saves, logs quiz_complete and writes result + profile', async () => {
    const f = createFakeServices({ now: 7 });
    const { progress, record } = await submitQuiz(f.services, session, answers, 3000);
    const seasonId = scoreQuiz(answers).seasonId;
    expect(record).toMatchObject({ seasonId, answers, createdAt: 7 });
    expect(progress).toEqual({ onboarded: true, result: record, referredBy: null });
    expect(f.saved()).toEqual(progress);
    expect(f.events).toEqual([
      { name: 'quiz_complete', params: { season: seasonId, duration_ms: 3000, is_retake: false } },
    ]);
    expect(f.writes.map((w) => w.method)).toEqual(['saveResult', 'saveProfile']);
    expect(f.writes[1]!.data).toEqual({ latestSeasonId: seasonId });
  });
  test('flags a retake when a result already exists', async () => {
    const f = createFakeServices();
    const first = await submitQuiz(f.services, session, answers, 1);
    await submitQuiz(f.services, { ...session, progress: first.progress }, answers, 1);
    expect(f.events[1]!.params).toMatchObject({ is_retake: true });
  });
});

describe('recordReferral', () => {
  test('stores the first inviter and reports the open', async () => {
    const f = createFakeServices({ now: 5 });
    const next = await recordReferral(f.services, session, 'ABCD1234', 'true-winter');
    expect(next.referredBy).toBe('ABCD1234');
    expect(f.writes).toEqual([
      {
        method: 'saveReferral',
        userId: USER,
        data: { refCode: 'ABCD1234', inviterSeason: 'true-winter', openedAt: 5 },
      },
      { method: 'saveProfile', userId: USER, data: { referredBy: 'ABCD1234' } },
    ]);
  });
  test('first touch wins: a second link writes nothing, locally or to history/profile', async () => {
    const f = createFakeServices();
    const progress = { ...INITIAL_PROGRESS, referredBy: 'FIRST' };
    const next = await recordReferral(f.services, { ...session, progress }, 'SECOND');
    expect(next).toBe(progress);
    expect(next.referredBy).toBe('FIRST');
    expect(f.saved()).toBeNull();
    expect(f.writes).toEqual([]);
  });
  test('first touch across two opens in a row keeps the first code only', async () => {
    const f = createFakeServices({ now: 5 });
    const first = await recordReferral(f.services, session, 'FIRST1');
    await recordReferral(f.services, { ...session, progress: first }, 'SECOND2');
    expect(f.saved()?.referredBy).toBe('FIRST1');
    expect(f.writes.filter((w) => w.method === 'saveProfile').map((w) => w.data)).toEqual([{ referredBy: 'FIRST1' }]);
    expect(f.writes.filter((w) => w.method === 'saveReferral')).toHaveLength(1);
  });
  test('ignores self-referrals', async () => {
    const f = createFakeServices();
    const next = await recordReferral(f.services, session, OWN_CODE);
    expect(next).toBe(INITIAL_PROGRESS);
    expect(f.writes).toEqual([]);
  });
});

describe('resetProgress', () => {
  test('saves the initial progress', async () => {
    const f = createFakeServices();
    await f.services.progress.save({ ...INITIAL_PROGRESS, onboarded: true });
    expect(await resetProgress(f.services)).toEqual(INITIAL_PROGRESS);
    expect(f.saved()).toEqual(INITIAL_PROGRESS);
  });
});

describe('shareResult / inviteFriend', () => {
  const season = { id: 'true-winter' as const, name: 'True Winter' };

  test('shares the card with the https link and logs tap + sheet', async () => {
    const f = createFakeServices();
    const card = { current: {} };
    await shareResult(f.services, { season, refCode: 'ABCD1234', source: 'result', card });
    const link = 'https://seasonly.app/i/ABCD1234?s=true-winter';
    expect(f.shares).toEqual([{ kind: 'image', target: card, message: expect.stringContaining(link), url: link }]);
    expect(f.events).toEqual([
      { name: 'share_tap', params: { season: 'true-winter', source: 'result' } },
      { name: 'share_sheet_opened', params: { season: 'true-winter', method: 'image', confirmed: false } },
    ]);
  });
  test('falls back to the ANON code and skips share_sheet_opened when no sheet opened', async () => {
    const f = createFakeServices({ share: { method: 'text', opened: false, confirmed: false } });
    await shareResult(f.services, { season, refCode: null, source: 'home', card: { current: null } });
    expect(f.shares[0]!.url).toBe('https://seasonly.app/i/ANON?s=true-winter');
    expect(f.events.map((e) => e.name)).toEqual(['share_tap']);
  });
  test('invite shares text without a season when there is no result', async () => {
    const f = createFakeServices({ share: { method: 'text', opened: true, confirmed: true } });
    await inviteFriend(f.services, { seasonId: null, refCode: 'ABCD1234', source: 'home' });
    expect(f.shares).toEqual([
      {
        kind: 'text',
        message: 'Find your colour season in 60 seconds with Seasonly 🎨 https://seasonly.app/i/ABCD1234',
        url: 'https://seasonly.app/i/ABCD1234',
      },
    ]);
    expect(f.events).toEqual([
      { name: 'invite_tap', params: { season: 'none', source: 'home' } },
      { name: 'invite_sheet_opened', params: { confirmed: true } },
    ]);
  });
});

/**
 * End-to-end core loop through the real Expo Router screens (jest-expo, iOS preset):
 * onboarding → 10-question quiz → result → share (image via share sheet)
 * → paywall fake door → "Coming soon" → home "My palette".
 */
import { fireEvent, renderRouter, screen, waitFor } from 'expo-router/testing-library';
import * as Sharing from 'expo-sharing';
import { captureRef } from 'react-native-view-shot';
import { QUESTIONS } from '../src/domain/quiz/questions';
import { scoreQuiz } from '../src/domain/quiz/scoring';
import { SEASONS } from '../src/domain/season/seasons';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);
jest.mock('expo-sharing', () => ({
  isAvailableAsync: jest.fn(async () => true),
  shareAsync: jest.fn(async () => undefined),
}));
jest.mock('react-native-view-shot', () => ({
  captureRef: jest.fn(async () => 'file:///tmp/seasonly-card.png'),
}));

beforeEach(async () => {
  const AsyncStorage = require('@react-native-async-storage/async-storage');
  await AsyncStorage.clear();
});

const logSpy = jest.spyOn(console, 'log').mockImplementation(() => undefined);

function loggedEvents(): string[] {
  return logSpy.mock.calls.filter((c) => c[0] === '[analytics]').map((c) => String(c[1]));
}

test('onboarding → quiz → result → share → paywall → home', async () => {
  const r = await renderRouter('./src/app', { initialUrl: '/' });

  // Onboarding
  await screen.findByText('Find my season');
  expect(r.getPathname()).toBe('/onboarding');
  await fireEvent.press(screen.getByTestId('start-quiz'));

  // Quiz: always choose the first option
  const answers: Record<string, string> = {};
  for (const q of QUESTIONS) {
    const opt = q.options[0]!;
    answers[q.id] = opt.id;
    const btn = await screen.findByTestId(`opt-${q.id}-${opt.id}`);
    await fireEvent.press(btn);
  }

  // Result
  const expected = SEASONS[scoreQuiz(answers).seasonId];
  await waitFor(() => expect(r.getPathname()).toBe('/result'));
  expect(screen.getAllByText(expected.name).length).toBeGreaterThan(0);

  // Share: image captured and native share sheet opened
  await fireEvent.press(screen.getByTestId('share'));
  await waitFor(() => expect(Sharing.shareAsync).toHaveBeenCalledTimes(1));
  expect(captureRef).toHaveBeenCalled();
  expect((Sharing.shareAsync as jest.Mock).mock.calls[0][0]).toBe('file:///tmp/seasonly-card.png');
  // expo-sharing can't confirm a share, so it must never be reported as one.
  await waitFor(() =>
    expect(
      JSON.parse(String(logSpy.mock.calls.find((c) => c[0] === '[analytics]' && c[1] === 'share_sheet_opened')?.[2])),
    ).toEqual(expect.objectContaining({ method: 'image', confirmed: false })),
  );
  expect(loggedEvents()).not.toContain('share_complete');

  // Paywall fake door
  await fireEvent.press(screen.getByTestId('unlock-pro'));
  await waitFor(() => expect(r.getPathname()).toBe('/paywall'));
  await fireEvent.press(screen.getByTestId('plan-annual'));
  await fireEvent.press(screen.getByTestId('paywall-buy'));
  await screen.findByTestId('paywall-coming-soon');
  expect(screen.getByText(/on the early list/)).toBeTruthy();
  await fireEvent.press(screen.getByText('Done'));

  // Home "My palette"
  await waitFor(() => expect(r.getPathname()).toBe('/result'));
  await fireEvent.press(screen.getByTestId('go-home'));
  await waitFor(() => expect(r.getPathname()).toBe('/home'));
  await screen.findByText('Your best colours');

  const events = loggedEvents();
  for (const e of [
    'app_open',
    'onboarding_start',
    'onboarding_complete',
    'quiz_start',
    'quiz_answer',
    'quiz_complete',
    'result_view',
    'share_tap',
    'share_sheet_opened',
    'paywall_view',
    'paywall_plan_select',
    'paywall_buy_tap',
    'waitlist_join',
    'palette_view',
  ]) {
    expect(events).toContain(e);
  }
});

test('share falls back to RN Share text + link when image sharing is unavailable', async () => {
  (Sharing.isAvailableAsync as jest.Mock).mockResolvedValueOnce(false);
  const { Share } = require('react-native');
  const shareSpy = jest.spyOn(Share, 'share').mockResolvedValue({ action: 'sharedAction' });
  const { shareCard } = require('../src/infrastructure/sharing/ExpoSharer');
  const out = await shareCard({ current: {} }, 'msg', 'https://seasonly.app/i/ABC');
  expect(out).toEqual({ method: 'text', opened: true, confirmed: true });
  expect(shareSpy).toHaveBeenCalledWith(expect.objectContaining({ message: 'msg', url: 'https://seasonly.app/i/ABC' }));
});

test('dismissed text share is not confirmed', async () => {
  const { Share } = require('react-native');
  jest.spyOn(Share, 'share').mockResolvedValue({ action: 'dismissedAction' });
  const { shareText } = require('../src/infrastructure/sharing/ExpoSharer');
  expect(await shareText('msg', 'u')).toEqual({ method: 'text', opened: true, confirmed: false });
});

test('shared invite link is the https placeholder, in-app deep link stays on the app scheme', () => {
  const { buildShareInviteLink, buildShareMessage } = require('../src/domain/referral/referral');
  const { buildInviteLink } = require('../src/infrastructure/linking/deepLinks');
  const link = buildShareInviteLink('ABCD1234', 'true-winter');
  expect(link).toBe('https://seasonly.app/i/ABCD1234?s=true-winter');
  expect(buildShareMessage('True Winter', link)).toContain(link);
  expect(buildShareMessage('True Winter', link)).not.toMatch(/seasonly:\/\/|exp:\/\//);
  // In-app deep link still goes through Linking.createURL (seasonly:// or exp://…/--/ in Expo Go).
  expect(buildInviteLink('ABCD1234', 'true-winter')).toMatch(/:\/\/.*invite/);
});

test('invite deep link records the referral and lands on onboarding', async () => {
  const r = await renderRouter('./src/app', { initialUrl: '/invite?ref=abc12345&s=true-winter' });
  await screen.findByText('Find my season');
  expect(r.getPathname()).toBe('/onboarding');
  expect(loggedEvents()).toContain('referral_open');
});

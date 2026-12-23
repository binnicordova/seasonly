/**
 * Edge cases through the real screens: quiz double taps, Back mid-quiz, corrupt storage
 * at boot, and share sheets that fail. Tap time is controlled through `mockNow`.
 */
import { act, fireEvent, renderRouter, screen, waitFor } from 'expo-router/testing-library';
import { BackHandler } from 'react-native';
import * as Sharing from 'expo-sharing';
import { QUESTIONS } from '../src/domain/quiz/questions';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);
jest.mock('expo-crypto', () => ({ randomUUID: () => require('crypto').randomUUID() }));
jest.mock('expo-sharing', () => ({
  isAvailableAsync: jest.fn(async () => true),
  shareAsync: jest.fn(async () => undefined),
}));
jest.mock('react-native-view-shot', () => ({
  captureRef: jest.fn(async () => 'file:///tmp/seasonly-card.png'),
}));

let mockNow = 0;
jest.mock('../src/ui/hooks/useTapGuard', () => {
  const actual = jest.requireActual('../src/ui/hooks/useTapGuard');
  const { useState } = jest.requireActual('react');
  return {
    ...actual,
    useTapGuard: () => useState(() => actual.createTapGuard(actual.TAP_COOLDOWN_MS, () => mockNow))[0],
  };
});

type BackListener = Parameters<typeof BackHandler.addEventListener>[1];
const backHandlers: BackListener[] = [];
jest.spyOn(BackHandler, 'addEventListener').mockImplementation((_event, handler) => {
  backHandlers.push(handler);
  return {
    remove: () => {
      const i = backHandlers.indexOf(handler);
      if (i >= 0) backHandlers.splice(i, 1);
    },
  };
});

const logSpy = jest.spyOn(console, 'log').mockImplementation(() => undefined);
jest.spyOn(console, 'warn').mockImplementation(() => undefined);

beforeEach(async () => {
  mockNow = 0;
  logSpy.mockClear();
  await require('@react-native-async-storage/async-storage').clear();
});

/** A deliberate tap: long after the previous one. */
const later = () => {
  mockNow += 10_000;
};

function events(name: string) {
  return logSpy.mock.calls.filter((c) => c[0] === '[analytics]' && c[1] === name).map((c) => JSON.parse(String(c[2])));
}

const position = () => screen.getByTestId('quiz-position').props.accessibilityLabel as string;

async function openQuiz() {
  const r = await renderRouter('./src/app', { initialUrl: '/' });
  await screen.findByText('Find my season');
  later();
  await fireEvent.press(screen.getByTestId('start-quiz'));
  await screen.findByTestId('quiz-position');
  return r;
}

async function answer(i: number) {
  const q = QUESTIONS[i]!;
  await fireEvent.press(await screen.findByTestId(`opt-${q.id}-${q.options[0]!.id}`));
}

describe('quiz double-tap guard', () => {
  test('a second tap right after an answer does not answer (skip) the next question', async () => {
    await openQuiz();
    later();
    await answer(0);
    expect(position()).toBe('Question 2 of 10');

    // Same instant: the finger is still on the screen where question 2's option now is.
    await answer(1);
    expect(position()).toBe('Question 2 of 10');
    expect(events('quiz_answer').map((e) => e.question_id)).toEqual([QUESTIONS[0]!.id]);

    later();
    await answer(1);
    expect(position()).toBe('Question 3 of 10');
  });

  test('double-tapping Back goes back one question, not two', async () => {
    await openQuiz();
    for (const i of [0, 1, 2]) {
      later();
      await answer(i);
    }
    expect(position()).toBe('Question 4 of 10');

    later();
    await fireEvent.press(screen.getByTestId('quiz-back'));
    await fireEvent.press(screen.getByTestId('quiz-back'));
    expect(position()).toBe('Question 3 of 10');

    later();
    await fireEvent.press(screen.getByTestId('quiz-back'));
    expect(position()).toBe('Question 2 of 10');
  });

  test('double-tapping the last answer submits once and shows the result', async () => {
    const r = await openQuiz();
    for (let i = 0; i < QUESTIONS.length - 1; i++) {
      later();
      await answer(i);
    }
    later();
    const last = QUESTIONS[QUESTIONS.length - 1]!;
    const btn = screen.getByTestId(`opt-${last.id}-${last.options[0]!.id}`);
    await fireEvent.press(btn);
    await fireEvent.press(btn);
    await waitFor(() => expect(r.getPathname()).toBe('/result'));
    expect(events('quiz_complete')).toHaveLength(1);
  });

  test('Android hardware back mid-quiz returns to the previous question', async () => {
    const r = await openQuiz();
    for (const i of [0, 1]) {
      later();
      await answer(i);
    }
    expect(position()).toBe('Question 3 of 10');
    later();
    // Same order as RN: the newest listener first, stop at the first one that handles it.
    await act(async () => {
      [...backHandlers].reverse().some((h) => h({} as Parameters<BackListener>[0]));
    });
    expect(position()).toBe('Question 2 of 10');
    expect(r.getPathname()).toBe('/quiz');
  });
});

describe('storage edge cases at boot', () => {
  test('corrupt progress JSON boots to onboarding instead of crashing', async () => {
    await require('@react-native-async-storage/async-storage').setItem('seasonly:app:v1', '{"onboarded":tr');
    const r = await renderRouter('./src/app', { initialUrl: '/' });
    await screen.findByText('Find my season');
    expect(r.getPathname()).toBe('/onboarding');
  });

  test('a stored result for an unknown season is dropped (no crash on Home)', async () => {
    await require('@react-native-async-storage/async-storage').setItem(
      'seasonly:app:v1',
      JSON.stringify({ onboarded: true, result: { seasonId: 'deep-galaxy' }, referredBy: null }),
    );
    const r = await renderRouter('./src/app', { initialUrl: '/' });
    await waitFor(() => expect(r.getPathname()).toBe('/quiz'));
  });
});

describe('share sheet failures', () => {
  test('image and text share both failing does not throw, and Share works again afterwards', async () => {
    const { Share } = require('react-native');
    (Sharing.shareAsync as jest.Mock).mockRejectedValueOnce(new Error('cancelled'));
    const shareSpy = jest.spyOn(Share, 'share').mockRejectedValueOnce(new Error('no activity'));

    const r = await openQuiz();
    for (let i = 0; i < QUESTIONS.length; i++) {
      later();
      await answer(i);
    }
    await waitFor(() => expect(r.getPathname()).toBe('/result'));

    later();
    await fireEvent.press(screen.getByTestId('share'));
    await waitFor(() => expect(shareSpy).toHaveBeenCalledTimes(1));
    await waitFor(() => expect(screen.getByTestId('share').props.accessibilityState.busy).toBe(false));
    expect(events('share_sheet_opened')).toHaveLength(0);

    later();
    await fireEvent.press(screen.getByTestId('share'));
    await waitFor(() => expect(events('share_sheet_opened')).toHaveLength(1));
  });
});

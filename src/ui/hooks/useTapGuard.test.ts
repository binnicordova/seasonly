import { createTapGuard, TAP_COOLDOWN_MS } from './useTapGuard';

test('allows the first tap and blocks taps inside the cooldown', () => {
  let now = 1000;
  const allow = createTapGuard(TAP_COOLDOWN_MS, () => now);
  expect(allow()).toBe(true);
  expect(allow()).toBe(false);
  now += TAP_COOLDOWN_MS - 1;
  expect(allow()).toBe(false);
  now += 1;
  expect(allow()).toBe(true);
});

test('a blocked tap does not extend the cooldown', () => {
  let now = 0;
  const allow = createTapGuard(100, () => now);
  expect(allow()).toBe(true);
  now = 90;
  expect(allow()).toBe(false);
  now = 100;
  expect(allow()).toBe(true);
});

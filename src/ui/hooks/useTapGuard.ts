import { useState } from 'react';

/** Taps closer together than this count as one (a double tap). */
export const TAP_COOLDOWN_MS = 400;

/**
 * Returns `allow()`: true for the first tap, false for any tap within `cooldownMs` of the
 * last allowed one. Stops a double tap from answering the next question or navigating twice.
 */
export function createTapGuard(cooldownMs = TAP_COOLDOWN_MS, now: () => number = Date.now): () => boolean {
  let last = Number.NEGATIVE_INFINITY;
  return () => {
    const t = now();
    if (t - last < cooldownMs) return false;
    last = t;
    return true;
  };
}

/** One tap guard per component instance. */
export function useTapGuard(cooldownMs = TAP_COOLDOWN_MS): () => boolean {
  const [allow] = useState(() => createTapGuard(cooldownMs));
  return allow;
}

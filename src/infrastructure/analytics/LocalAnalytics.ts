import type { AnalyticsTracker } from '../../application/ports/AnalyticsTracker';

/** Logs events to the console (dev, Expo Go, and the Firebase fallback on native). */
export function createConsoleAnalytics(prefix = '[analytics]'): AnalyticsTracker {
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

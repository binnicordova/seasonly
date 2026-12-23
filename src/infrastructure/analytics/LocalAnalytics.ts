import type { AnalyticsTracker } from '../../application/ports/AnalyticsTracker';

/** Logs events to the console. v1 has no remote analytics backend; this is the only tracker. */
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

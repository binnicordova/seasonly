import type { AnalyticsEvents, EventName } from '../analytics/events';

export interface AnalyticsTracker {
  setUserId(userId: string): void;
  logEvent<E extends EventName>(name: E, params: AnalyticsEvents[E]): void;
}

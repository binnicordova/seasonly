import type { AnalyticsTracker } from './AnalyticsTracker';
import type { Clock } from './Clock';
import type { IdGenerator } from './IdGenerator';
import type { IdentityStore } from './IdentityStore';
import type { ProgressRepository } from './ProgressRepository';
import type { ResultRepository } from './ResultRepository';
import type { Sharer } from './Sharer';

/** Every port the use cases need, wired once by infrastructure/composition.ts. All on-device in v1. */
export interface AppServices {
  identity: IdentityStore;
  ids: IdGenerator;
  results: ResultRepository;
  analytics: AnalyticsTracker;
  progress: ProgressRepository;
  clock: Clock;
  sharer: Sharer;
}

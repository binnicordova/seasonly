import type { AnalyticsTracker } from './AnalyticsTracker';
import type { Clock } from './Clock';
import type { ProgressRepository } from './ProgressRepository';
import type { ResultRepository } from './ResultRepository';
import type { Sharer } from './Sharer';
import type { UserIdentity } from './UserIdentity';

/** Every port the use cases need, wired once by infrastructure/composition.ts. */
export interface AppServices {
  backend: 'firebase' | 'local';
  identity: UserIdentity;
  results: ResultRepository;
  analytics: AnalyticsTracker;
  progress: ProgressRepository;
  clock: Clock;
  sharer: Sharer;
}

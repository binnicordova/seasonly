import type { AnalyticsTracker } from './AnalyticsTracker';
import type { Clock } from './Clock';
import type { CommerceRepo } from './CommerceRepo';
import type { FeatureFlags } from './FeatureFlags';
import type { IdGenerator } from './IdGenerator';
import type { IdentityStore } from './IdentityStore';
import type { KeyValueStore } from './KeyValueStore';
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
  /** The store (Google Play Billing via expo-iap) in store/dev builds; UnavailableCommerce in Expo Go. */
  commerce: CommerceRepo;
  flags: FeatureFlags;
  /** Raw on-device storage, for the saved entitlements. */
  storage: KeyValueStore;
  /** The app version (`app.json` version), e.g. "1.1.0". */
  appVersion: string;
}

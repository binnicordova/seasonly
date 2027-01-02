/**
 * Composition root: the only place that knows which adapter implements each port.
 * v1 is fully on-device: no login, no backend, no env vars. Identity, progress and
 * history live in AsyncStorage; analytics log to the console. Purchases (v1.1.0) go through Google Play Billing
 * (expo-iap) in store and development builds; Expo Go and web have no expo-iap module and get UnavailableCommerce,
 * so every offer stays hidden there.
 */
import Constants from 'expo-constants';
import { Platform } from 'react-native';
import type { AppServices } from '../application/ports/AppServices';
import type { CommerceRepo } from '../application/ports/CommerceRepo';
import { createConsoleAnalytics } from './analytics/LocalAnalytics';
import { systemClock } from './clock/SystemClock';
import { createBundledFlags } from './config/featureFlags';
import { ExpoIapCommerce, loadExpoIap } from './iap/ExpoIapCommerce';
import { UnavailableCommerce } from './iap/UnavailableCommerce';
import { expoIdGenerator } from './identity/ExpoIdGenerator';
import { createKeyValueIdentityStore } from './identity/KeyValueIdentityStore';
import { expoSharer } from './sharing/ExpoSharer';
import { asyncStorageStore } from './storage/AsyncStorageStore';
import { createProgressRepository } from './storage/KeyValueProgressRepository';
import { createLocalResultRepository } from './storage/LocalResultRepository';

function createCommerce(): CommerceRepo {
  const iap = Platform.OS === 'web' ? null : loadExpoIap();
  return iap ? new ExpoIapCommerce(iap) : new UnavailableCommerce();
}

export function createServices(): AppServices {
  return {
    identity: createKeyValueIdentityStore(asyncStorageStore),
    ids: expoIdGenerator,
    results: createLocalResultRepository(asyncStorageStore),
    analytics: createConsoleAnalytics(),
    progress: createProgressRepository(asyncStorageStore),
    clock: systemClock,
    sharer: expoSharer,
    commerce: createCommerce(),
    flags: createBundledFlags(),
    storage: asyncStorageStore,
    appVersion: Constants.expoConfig?.version ?? 'unknown',
  };
}

let services: AppServices | null = null;

/** Async so a future adapter can initialise lazily without changing callers. */
export async function getServices(): Promise<AppServices> {
  services ??= createServices();
  return services;
}

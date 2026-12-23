/**
 * Composition root: the only place that knows which adapter implements each port.
 * v1 is fully on-device: no login, no backend, no env vars. Identity, progress and
 * history live in AsyncStorage; analytics log to the console.
 */
import type { AppServices } from '../application/ports/AppServices';
import { createConsoleAnalytics } from './analytics/LocalAnalytics';
import { systemClock } from './clock/SystemClock';
import { expoIdGenerator } from './identity/ExpoIdGenerator';
import { createKeyValueIdentityStore } from './identity/KeyValueIdentityStore';
import { expoSharer } from './sharing/ExpoSharer';
import { asyncStorageStore } from './storage/AsyncStorageStore';
import { createProgressRepository } from './storage/KeyValueProgressRepository';
import { createLocalResultRepository } from './storage/LocalResultRepository';

export function createServices(): AppServices {
  return {
    identity: createKeyValueIdentityStore(asyncStorageStore),
    ids: expoIdGenerator,
    results: createLocalResultRepository(asyncStorageStore),
    analytics: createConsoleAnalytics(),
    progress: createProgressRepository(asyncStorageStore),
    clock: systemClock,
    sharer: expoSharer,
  };
}

let services: AppServices | null = null;

/** Async so a future adapter can initialise lazily without changing callers. */
export async function getServices(): Promise<AppServices> {
  services ??= createServices();
  return services;
}

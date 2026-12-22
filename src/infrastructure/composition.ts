/**
 * Composition root: the only place that knows which adapter implements each port.
 * Picks Firebase when the EXPO_PUBLIC_FIREBASE_* env vars are set, otherwise the local
 * mock (AsyncStorage + console analytics). Progress, clock and sharing are always local.
 *
 * Expo only inlines EXPO_PUBLIC_* vars accessed as `process.env.EXPO_PUBLIC_X`
 * (static member access), so each one is read explicitly.
 */
import type { AppServices } from '../application/ports/AppServices';
import { createConsoleAnalytics } from './analytics/LocalAnalytics';
import { systemClock } from './clock/SystemClock';
import { createLocalIdentity } from './identity/LocalIdentity';
import { expoSharer } from './sharing/ExpoSharer';
import { asyncStorageStore } from './storage/AsyncStorageStore';
import { createProgressRepository } from './storage/KeyValueProgressRepository';
import { createLocalResultRepository } from './storage/LocalResultRepository';

export function readFirebaseConfig() {
  const config = {
    apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY,
    authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN,
    projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID,
    storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
    appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID,
    measurementId: process.env.EXPO_PUBLIC_FIREBASE_MEASUREMENT_ID,
  };
  const ready = Boolean(config.apiKey && config.projectId && config.appId);
  return ready ? config : null;
}

const common = {
  progress: createProgressRepository(asyncStorageStore),
  clock: systemClock,
  sharer: expoSharer,
};

function createLocalServices(): AppServices {
  return {
    ...common,
    backend: 'local',
    identity: createLocalIdentity(asyncStorageStore),
    results: createLocalResultRepository(asyncStorageStore),
    analytics: createConsoleAnalytics(),
  };
}

let servicesPromise: Promise<AppServices> | null = null;

export function getServices(): Promise<AppServices> {
  if (!servicesPromise) {
    servicesPromise = (async () => {
      const config = readFirebaseConfig();
      if (config) {
        try {
          // Lazy import: the mock path never evaluates the Firebase SDK.
          const { createFirebaseServices } = await import('./firebase/FirebaseServices');
          return { ...common, backend: 'firebase', ...createFirebaseServices(config) };
        } catch (e) {
          console.warn('[services] Firebase init failed, falling back to local mock', e);
        }
      }
      return createLocalServices();
    })();
  }
  return servicesPromise;
}

/**
 * Service factory. Picks Firebase when the EXPO_PUBLIC_FIREBASE_* env vars are set,
 * otherwise the local mock (AsyncStorage + console analytics).
 *
 * Expo only inlines EXPO_PUBLIC_* vars accessed as `process.env.EXPO_PUBLIC_X`
 * (static member access), so each one is read explicitly.
 */
import { createLocalServices } from './local';
import type { Services } from './types';

export * from './types';
export * from './analytics-events';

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

let servicesPromise: Promise<Services> | null = null;

export function getServices(): Promise<Services> {
  if (!servicesPromise) {
    servicesPromise = (async () => {
      const config = readFirebaseConfig();
      if (config) {
        try {
          // Lazy import: the mock path never evaluates the Firebase SDK.
          const { createFirebaseServices } = await import('./firebase');
          return createFirebaseServices(config);
        } catch (e) {
          console.warn('[services] Firebase init failed, falling back to local mock', e);
        }
      }
      return createLocalServices();
    })();
  }
  return servicesPromise;
}

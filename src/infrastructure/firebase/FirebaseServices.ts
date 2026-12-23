/**
 * Firebase adapter (JS SDK only; Expo Go compatible). Thin and untested against a
 * live project: it type-checks and follows the documented SDK APIs.
 * Loaded lazily by the composition root only when EXPO_PUBLIC_FIREBASE_* env vars exist.
 */
import { initializeApp, getApps, type FirebaseOptions } from 'firebase/app';
import { getAuth, signInAnonymously } from 'firebase/auth';
import { addDoc, collection, doc, getFirestore, serverTimestamp, setDoc } from 'firebase/firestore';
import { getAnalytics, isSupported, logEvent, setUserId } from 'firebase/analytics';
import type { Analytics } from 'firebase/analytics';
import type { AnalyticsTracker } from '../../application/ports/AnalyticsTracker';
import type { ResultRepository } from '../../application/ports/ResultRepository';
import type { UserIdentity } from '../../application/ports/UserIdentity';
import { createConsoleAnalytics } from '../analytics/LocalAnalytics';

export interface FirebaseAdapters {
  identity: UserIdentity;
  results: ResultRepository;
  analytics: AnalyticsTracker;
}

export function createFirebaseServices(config: FirebaseOptions): FirebaseAdapters {
  const app = getApps()[0] ?? initializeApp(config);
  // NOTE: getAuth() in React Native uses in-memory persistence, so a new anonymous
  // uid is created per cold start. See README "Known gaps".
  const authInstance = getAuth(app);
  const firestore = getFirestore(app);

  let uidPromise: Promise<string> | null = null;
  const identity: UserIdentity = {
    getUserId() {
      if (!uidPromise) {
        uidPromise = (async () => {
          if (authInstance.currentUser) return authInstance.currentUser.uid;
          const cred = await signInAnonymously(authInstance);
          return cred.user.uid;
        })();
        uidPromise.catch(() => {
          uidPromise = null;
        });
      }
      return uidPromise;
    },
  };

  const results: ResultRepository = {
    async saveResult(userId, result) {
      await addDoc(collection(firestore, 'users', userId, 'results'), {
        ...result,
        serverCreatedAt: serverTimestamp(),
      });
    },
    async saveProfile(userId, profile) {
      await setDoc(doc(firestore, 'users', userId), { ...profile, updatedAt: serverTimestamp() }, { merge: true });
    },
    async saveReferral(userId, referral) {
      await addDoc(collection(firestore, 'referrals'), {
        ...referral,
        inviteeUid: userId,
        serverCreatedAt: serverTimestamp(),
      });
    },
    async saveWaitlistIntent(userId, intent) {
      await addDoc(collection(firestore, 'waitlist'), {
        ...intent,
        uid: userId,
        serverCreatedAt: serverTimestamp(),
      });
    },
  };

  // Firebase JS Analytics only works on web (needs gtag/DOM). On native in Expo Go
  // we fall back to console logging. See README "Known gaps".
  const fallback = createConsoleAnalytics('[analytics:fallback]');
  let ga: Analytics | null = null;
  let pendingUid: string | null = null;
  if (config.measurementId) {
    isSupported()
      .then((ok) => {
        if (!ok) return;
        ga = getAnalytics(app);
        if (pendingUid) setUserId(ga, pendingUid);
      })
      .catch(() => undefined);
  }
  const analytics: AnalyticsTracker = {
    setUserId(userId) {
      pendingUid = userId;
      fallback.setUserId(userId);
      if (ga) setUserId(ga, userId);
    },
    logEvent(name, params) {
      if (ga) logEvent(ga, name as string, params as Record<string, unknown>);
      else fallback.logEvent(name, params);
    },
  };

  return { identity, results, analytics };
}

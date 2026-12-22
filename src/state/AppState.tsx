import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { refCodeFromUserId } from '../lib/referral';
import { scoreQuiz, type Answers } from '../lib/scoring';
import { getServices, type QuizResultRecord, type Services } from '../services';

const STORAGE_KEY = 'seasonly:app:v1';

interface PersistedState {
  onboarded: boolean;
  result: QuizResultRecord | null;
  referredBy: string | null;
}

interface AppStateValue extends PersistedState {
  loaded: boolean;
  services: Services | null;
  userId: string | null;
  refCode: string | null;
  completeOnboarding(): Promise<void>;
  submitQuiz(answers: Answers, durationMs: number): Promise<QuizResultRecord>;
  recordReferral(refCode: string, inviterSeason?: string): Promise<void>;
  reset(): Promise<void>;
}

const AppStateContext = createContext<AppStateValue | null>(null);

const INITIAL: PersistedState = { onboarded: false, result: null, referredBy: null };

/** Fire-and-forget remote writes: the app is local-first and offline tolerant. */
function background(p: Promise<unknown>, label: string) {
  p.catch((e) => console.warn(`[db] ${label} failed`, e));
}

export function AppStateProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<PersistedState>(INITIAL);
  const [loaded, setLoaded] = useState(false);
  const [services, setServices] = useState<Services | null>(null);
  const [userId, setUserId] = useState<string | null>(null);
  const stateRef = useRef(state);
  // Intentional "latest value" ref: async actions read the newest state without re-creating callbacks.
  // eslint-disable-next-line react-hooks/refs
  stateRef.current = state;

  useEffect(() => {
    let alive = true;
    (async () => {
      let persisted = INITIAL;
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (raw) persisted = { ...INITIAL, ...(JSON.parse(raw) as Partial<PersistedState>) };
      } catch (e) {
        console.warn('[state] failed to read local state', e);
      }
      const svc = await getServices();
      let uid: string | null = null;
      try {
        uid = await svc.auth.getUserId();
        svc.analytics.setUserId(uid);
      } catch (e) {
        console.warn('[auth] anonymous sign-in failed; continuing offline', e);
      }
      if (!alive) return;
      setState(persisted);
      setServices(svc);
      setUserId(uid);
      setLoaded(true);
      svc.analytics.logEvent('app_open', { has_result: Boolean(persisted.result) });
    })();
    return () => {
      alive = false;
    };
  }, []);

  const persist = useCallback(async (next: PersistedState) => {
    stateRef.current = next;
    setState(next);
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  }, []);

  const completeOnboarding = useCallback(async () => {
    await persist({ ...stateRef.current, onboarded: true });
    if (services && userId) background(services.db.saveProfile(userId, { onboardedAt: Date.now() }), 'saveProfile');
  }, [persist, services, userId]);

  const submitQuiz = useCallback(
    async (answers: Answers, durationMs: number) => {
      const isRetake = Boolean(stateRef.current.result);
      const scored = scoreQuiz(answers);
      const record: QuizResultRecord = {
        seasonId: scored.seasonId,
        answers,
        normalized: scored.normalized,
        createdAt: Date.now(),
      };
      await persist({ ...stateRef.current, onboarded: true, result: record });
      if (services) {
        services.analytics.logEvent('quiz_complete', {
          season: record.seasonId,
          duration_ms: durationMs,
          is_retake: isRetake,
        });
        if (userId) {
          background(services.db.saveResult(userId, record), 'saveResult');
          background(services.db.saveProfile(userId, { latestSeasonId: record.seasonId }), 'saveProfile');
        }
      }
      return record;
    },
    [persist, services, userId],
  );

  const recordReferral = useCallback(
    async (refCode: string, inviterSeason?: string) => {
      const own = userId ? refCodeFromUserId(userId) : null;
      if (refCode === own) return; // ignore self-referral
      if (!stateRef.current.referredBy) await persist({ ...stateRef.current, referredBy: refCode });
      if (services && userId) {
        background(services.db.saveReferral(userId, { refCode, inviterSeason, openedAt: Date.now() }), 'saveReferral');
        background(services.db.saveProfile(userId, { referredBy: refCode }), 'saveProfile');
      }
    },
    [persist, services, userId],
  );

  const reset = useCallback(async () => {
    await persist(INITIAL);
  }, [persist]);

  const value = useMemo<AppStateValue>(
    () => ({
      ...state,
      loaded,
      services,
      userId,
      refCode: userId ? refCodeFromUserId(userId) : null,
      completeOnboarding,
      submitQuiz,
      recordReferral,
      reset,
    }),
    [state, loaded, services, userId, completeOnboarding, submitQuiz, recordReferral, reset],
  );

  return <AppStateContext.Provider value={value}>{children}</AppStateContext.Provider>;
}

export function useAppState(): AppStateValue {
  const ctx = useContext(AppStateContext);
  if (!ctx) throw new Error('useAppState must be used inside AppStateProvider');
  return ctx;
}

/** Convenience: log an event if services are ready (no-op before boot). */
export function useAnalytics() {
  const { services } = useAppState();
  return services?.analytics ?? null;
}

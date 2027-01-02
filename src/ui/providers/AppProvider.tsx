/**
 * Holds the session (progress + anonymous user id) in React state and exposes the
 * application use cases to screens. Adapters come only from the composition root.
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { AppServices } from '../../application/ports/AppServices';
import type { AnalyticsTracker } from '../../application/ports/AnalyticsTracker';
import { OfferSheetService } from '../../application/extras/OfferSheetService';
import { PurchaseService } from '../../application/purchases/PurchaseService';
import { completeOnboarding as completeOnboardingUseCase } from '../../application/usecases/completeOnboarding';
import { recordReferral as recordReferralUseCase } from '../../application/usecases/recordReferral';
import { resetProgress } from '../../application/usecases/resetProgress';
import type { Session } from '../../application/usecases/session';
import { startSession } from '../../application/usecases/startSession';
import { submitQuiz as submitQuizUseCase } from '../../application/usecases/submitQuiz';
import { INITIAL_PROGRESS, type Progress } from '../../domain/progress/progress';
import type { Answers } from '../../domain/quiz/questions';
import type { QuizResultRecord } from '../../domain/quiz/result';
import { refCodeFromUserId } from '../../domain/referral/referral';
import { getServices } from '../../infrastructure/composition';

interface AppValue extends Progress {
  loaded: boolean;
  services: AppServices | null;
  userId: string | null;
  /** Real purchases (v1.1.0). Null before boot or when services failed to load. */
  purchases: PurchaseService | null;
  /** When the automatic Extras sheet may open (v1.1.0). Null before boot. */
  offerSheet: OfferSheetService | null;
  refCode: string | null;
  completeOnboarding(): Promise<void>;
  submitQuiz(answers: Answers, durationMs: number): Promise<QuizResultRecord>;
  recordReferral(refCode: string, inviterSeason?: string): Promise<void>;
  reset(): Promise<void>;
}

const AppContext = createContext<AppValue | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [progress, setProgress] = useState<Progress>(INITIAL_PROGRESS);
  const [loaded, setLoaded] = useState(false);
  const [baseServices, setBaseServices] = useState<AppServices | null>(null);
  const [userId, setUserId] = useState<string | null>(null);
  const [purchases, setPurchases] = useState<PurchaseService | null>(null);
  const [offerSheet, setOfferSheet] = useState<OfferSheetService | null>(null);
  const progressRef = useRef(progress);
  // Intentional "latest value" ref: async actions read the newest state without re-creating callbacks.
  // eslint-disable-next-line react-hooks/refs
  progressRef.current = progress;

  useEffect(() => {
    let alive = true;
    (async () => {
      let svc: AppServices | null = null;
      try {
        svc = await getServices();
        const session = await startSession(svc);
        if (!alive) return;
        setProgress(session.progress);
        setBaseServices(svc);
        setUserId(session.userId);
        setLoaded(true);
        svc.analytics.logEvent('app_open', { has_result: Boolean(session.progress.result) });
        // Loads owned extras and restores from the store's purchase history. Never blocks the core flow.
        const service = new PurchaseService(svc);
        setPurchases(service);
        setOfferSheet(new OfferSheetService(svc.storage));
        service.start().catch((e: unknown) => console.warn('[purchases] start failed', e));
      } catch (e) {
        // Storage failed at boot: start from a fresh session instead of hanging on the boot screen.
        console.warn('[boot] could not restore the session; starting fresh', e);
        if (!alive) return;
        if (svc) setBaseServices(svc);
        setLoaded(true);
      }
    })();
    return () => {
      alive = false;
    };
  }, []);

  // Use cases save through this wrapper, so the UI updates as soon as progress changes
  // (before the storage write finishes) and later actions see the newest value.
  const services = useMemo<AppServices | null>(
    () =>
      baseServices && {
        ...baseServices,
        progress: {
          load: baseServices.progress.load,
          async save(next) {
            progressRef.current = next;
            setProgress(next);
            await baseServices.progress.save(next);
          },
        },
      },
    [baseServices],
  );

  const session = useCallback((): Session => ({ progress: progressRef.current, userId }), [userId]);

  const completeOnboarding = useCallback(async () => {
    if (services) await completeOnboardingUseCase(services, session());
  }, [services, session]);

  const submitQuiz = useCallback(
    async (answers: Answers, durationMs: number) => {
      if (!services) throw new Error('submitQuiz called before services loaded');
      const { record } = await submitQuizUseCase(services, session(), answers, durationMs);
      return record;
    },
    [services, session],
  );

  const recordReferral = useCallback(
    async (refCode: string, inviterSeason?: string) => {
      if (services) await recordReferralUseCase(services, session(), refCode, inviterSeason);
    },
    [services, session],
  );

  const reset = useCallback(async () => {
    if (services) await resetProgress(services);
  }, [services]);

  const value = useMemo<AppValue>(
    () => ({
      ...progress,
      loaded,
      services,
      userId,
      purchases,
      offerSheet,
      refCode: userId ? refCodeFromUserId(userId) : null,
      completeOnboarding,
      submitQuiz,
      recordReferral,
      reset,
    }),
    [progress, loaded, services, userId, purchases, offerSheet, completeOnboarding, submitQuiz, recordReferral, reset],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}

/** Analytics if services are ready (null before boot). */
export function useAnalytics(): AnalyticsTracker | null {
  return useApp().services?.analytics ?? null;
}

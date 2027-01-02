/** In-memory fakes of the ports, for use-case tests. */
import { INITIAL_PROGRESS, type Progress } from '../../domain/progress/progress';
import type { AnalyticsEvents, EventName } from '../analytics/events';
import type { AppServices } from '../ports/AppServices';
import type { CaptureTarget, ShareOutcome } from '../ports/Sharer';

export function createFakeServices(opts: { userId?: string | null; share?: ShareOutcome; now?: number } = {}) {
  const events: { name: EventName; params: AnalyticsEvents[EventName] }[] = [];
  const writes: { method: string; userId: string; data: unknown }[] = [];
  const shares: { kind: 'image' | 'text'; target?: CaptureTarget; message: string; url: string }[] = [];
  let saved: Progress | null = null;
  const outcome = opts.share ?? { method: 'image', opened: true, confirmed: false };
  const record = (method: string) => async (userId: string, data: unknown) => {
    writes.push({ method, userId, data });
  };

  const services: AppServices = {
    identity: {
      async load() {
        if (opts.userId === null) throw new Error('storage unavailable');
        return opts.userId ?? 'local_user12345678';
      },
      async save() {
        if (opts.userId === null) throw new Error('storage unavailable');
      },
    },
    ids: { randomUUID: () => '00000000-0000-4000-8000-000000000000' },
    results: {
      saveResult: record('saveResult'),
      listResults: async () => [],
      saveProfile: record('saveProfile'),
      loadProfile: async () => ({}),
      saveReferral: record('saveReferral'),
      listReferrals: async () => [],
    },
    analytics: {
      setUserId: () => undefined,
      logEvent: (name, params) => events.push({ name, params }),
    },
    progress: {
      load: async () => saved ?? INITIAL_PROGRESS,
      save: async (p) => {
        saved = p;
      },
    },
    clock: { now: () => opts.now ?? 1000 },
    sharer: {
      async shareImage(target, message, url) {
        shares.push({ kind: 'image', target, message, url });
        return outcome;
      },
      async shareText(message, url) {
        shares.push({ kind: 'text', message, url });
        return { ...outcome, method: 'text' };
      },
    },
    commerce: {
      purchasesOpen: false,
      listProducts: async () => [],
      purchase: async () => ({ status: 'unavailable' }),
      restore: async () => [],
      finish: async () => undefined,
      onPurchaseUpdate: () => () => undefined,
    },
    flags: {
      get: (key) => ({ purchases_enabled: false, extras_sheet_enabled: false, extras_sheet_cooldown_days: 3 })[key],
    },
    storage: { getItem: async () => null, setItem: async () => undefined },
    appVersion: '1.1.0',
  };
  return { services, events, writes, shares, saved: () => saved };
}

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
    backend: 'local',
    identity: {
      async getUserId() {
        if (opts.userId === null) throw new Error('offline');
        return opts.userId ?? 'local_user12345678';
      },
    },
    results: {
      saveResult: record('saveResult'),
      saveProfile: record('saveProfile'),
      saveReferral: record('saveReferral'),
      saveWaitlistIntent: record('saveWaitlistIntent'),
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
  };
  return { services, events, writes, shares, saved: () => saved };
}

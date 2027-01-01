// Real purchases: the one place that turns store results into saved entitlements. Ported from Trophy Lake
// (`src/state/purchases.ts`, PR #42); keep the two in step. Order matters: grant → save to the device → only then
// finish (acknowledge/consume) with the store. If the save fails, the purchase stays unfinished and the next restore
// grants it again (Play keeps an unacknowledged purchase for 3 days before refunding it, and the app restores on
// every start).
import {
  emptyEntitlements,
  isOwned,
  parseEntitlements,
  restoreFromHistory,
  storeCallsAllowed,
  type EntitlementSave,
} from '../../domain/purchases/entitlements';
import type { OfferPlacement, RestoreSource } from '../analytics/events';
import type { AnalyticsTracker } from '../ports/AnalyticsTracker';
import type { Clock } from '../ports/Clock';
import type { CommerceRepo, PurchaseOutcome, StorePurchase } from '../ports/CommerceRepo';
import type { FeatureFlags } from '../ports/FeatureFlags';
import type { KeyValueStore } from '../ports/KeyValueStore';

export const ENTITLEMENTS_KEY = 'seasonly:entitlements:v1';

export interface PurchaseDeps {
  commerce: CommerceRepo;
  flags: FeatureFlags;
  storage: KeyValueStore;
  analytics: Pick<AnalyticsTracker, 'logEvent'>;
  clock: Clock;
  /** Where unexpected errors go (console in v1; a crash reporter later). */
  onError?: (error: unknown, context: { during: string }) => void;
}

export interface RestoreSummary {
  /** False when no store call was made (flag off, no store) or it failed. */
  ok: boolean;
  /** SKUs newly granted. */
  granted: string[];
}

const failReason = (o: PurchaseOutcome) => (o.status === 'failed' ? o.reason : o.status).slice(0, 40);

export class PurchaseService {
  private save: EntitlementSave = emptyEntitlements();
  private loaded: Promise<void> | null = null;
  private queue: Promise<unknown> = Promise.resolve();
  private subscribers = new Set<() => void>();
  private unsubscribeStore: (() => void) | null = null;

  constructor(private readonly deps: PurchaseDeps) {}

  /** `purchases_enabled` is on and there is a store here. With it off, nothing calls the store. */
  get storeCallsAllowed(): boolean {
    return storeCallsAllowed(this.deps.flags.get('purchases_enabled'), this.deps.commerce.purchasesOpen);
  }

  get snapshot(): EntitlementSave {
    return this.save;
  }

  owns(sku: string): boolean {
    return isOwned(this.save, sku);
  }

  subscribe = (fn: () => void): (() => void) => {
    this.subscribers.add(fn);
    return () => this.subscribers.delete(fn);
  };

  /** Loads the saved entitlements (once). Works offline and with the flag off. */
  load(): Promise<void> {
    this.loaded ??= this.deps.storage
      .getItem(ENTITLEMENTS_KEY)
      .then((raw) => this.set(parseEntitlements(raw)))
      .catch((e: unknown) => this.report(e, 'entitlements_load'));
    return this.loaded;
  }

  /** App start: load, then (flag on, store here) restore from the store's history and listen for late payments. */
  async start(): Promise<RestoreSummary> {
    await this.load();
    if (!this.storeCallsAllowed) return { ok: false, granted: [] };
    this.unsubscribeStore ??= this.deps.commerce.onPurchaseUpdate((p) => {
      void this.serial(() => this.grantAndFinish([p]));
    });
    return this.restore('start');
  }

  /** The Restore button and app start. */
  restore(source: RestoreSource): Promise<RestoreSummary> {
    return this.serial(async () => {
      await this.load();
      if (!this.storeCallsAllowed) return { ok: false, granted: [] };
      let history: StorePurchase[];
      try {
        history = await this.deps.commerce.restore();
      } catch (e) {
        this.report(e, 'iap_restore');
        return { ok: false, granted: [] };
      }
      const granted = await this.grantAndFinish(history);
      // On start, log only when something came back.
      if (source === 'button' || granted.length > 0)
        this.deps.analytics.logEvent('restore_success', { source, restored: granted.length });
      return { ok: true, granted };
    });
  }

  /** A buy button. Grants only a paid purchase; pending, cancelled and failed grant nothing. */
  buy(sku: string, placement: OfferPlacement): Promise<PurchaseOutcome> {
    return this.serial(async () => {
      await this.load();
      if (!this.storeCallsAllowed) return { status: 'unavailable' } as const;
      if (this.owns(sku)) return { status: 'already_owned' } as const;
      this.deps.analytics.logEvent('purchase_start', { product_id: sku, placement });
      let outcome: PurchaseOutcome;
      try {
        outcome = await this.deps.commerce.purchase(sku);
      } catch (e) {
        this.report(e, 'iap_purchase');
        outcome = { status: 'failed', reason: 'exception' };
      }
      if (outcome.status === 'purchased') {
        const granted = await this.grantAndFinish([outcome.purchase]);
        if (granted.length === 0 && !this.owns(sku)) outcome = { status: 'failed', reason: 'not_granted' };
      }
      if (outcome.status === 'purchased')
        this.deps.analytics.logEvent('purchase_success', { product_id: sku, placement });
      else this.deps.analytics.logEvent('purchase_fail', { product_id: sku, placement, reason: failReason(outcome) });
      return outcome;
    }).then(async (outcome) => {
      // The store says it's owned but this device didn't know: re-derive from history.
      if (outcome.status === 'already_owned' && !this.owns(sku)) await this.restore('button');
      return outcome;
    });
  }

  /** Grant → save → finish. Returns the SKUs newly granted. */
  private async grantAndFinish(purchases: readonly StorePurchase[]): Promise<string[]> {
    const before = this.save;
    const r = restoreFromHistory(before, purchases, this.deps.clock.now());
    if (r.save !== before) {
      try {
        await this.deps.storage.setItem(ENTITLEMENTS_KEY, JSON.stringify(r.save));
      } catch (e) {
        // Don't finish: the store keeps the purchase and the next restore grants it again.
        this.report(e, 'entitlements_save');
        this.set(r.save); // the user still gets it this session
        return r.granted;
      }
      this.set(r.save);
    }
    for (const { purchase, consumable } of r.toFinish) {
      try {
        await this.deps.commerce.finish(purchase, consumable);
      } catch (e) {
        this.report(e, 'iap_finish');
      }
    }
    return r.granted;
  }

  private set(save: EntitlementSave): void {
    this.save = save;
    for (const fn of this.subscribers) fn();
  }

  private report(e: unknown, during: string): void {
    (this.deps.onError ?? ((err, ctx) => console.warn('[purchases]', ctx.during, err)))(e, { during });
  }

  private serial<T>(work: () => Promise<T>): Promise<T> {
    const run = this.queue.then(work, work);
    this.queue = run.catch(() => undefined);
    return run;
  }
}

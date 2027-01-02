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
import { EXTRA_SKU } from '../../domain/purchases/catalog';
import type { FunnelBase, OfferPlacement, PriceParams, RestoreSource } from '../analytics/events';
import type { AnalyticsTracker } from '../ports/AnalyticsTracker';
import type { Clock } from '../ports/Clock';
import type { CommerceRepo, Product, PurchaseOutcome, StorePurchase } from '../ports/CommerceRepo';
import type { FeatureFlags } from '../ports/FeatureFlags';
import type { KeyValueStore } from '../ports/KeyValueStore';

export const ENTITLEMENTS_KEY = 'seasonly:entitlements:v1';

export interface PurchaseDeps {
  commerce: CommerceRepo;
  flags: FeatureFlags;
  storage: KeyValueStore;
  analytics: Pick<AnalyticsTracker, 'logEvent'>;
  clock: Clock;
  /** The app version sent with every funnel event (`app_version`). */
  appVersion: string;
  /** Where unexpected errors go (console in v1; a crash reporter later). */
  onError?: (error: unknown, context: { during: string }) => void;
}

export interface RestoreSummary {
  /** False when no store call was made (flag off, no store) or it failed. */
  ok: boolean;
  /** SKUs newly granted. */
  granted: string[];
}

const failCode = (o: PurchaseOutcome) => (o.status === 'failed' ? o.reason : o.status).slice(0, 40);

/** Analytics price params from a store product (0 and '' when the store didn't say). */
export const priceParams = (p: Pick<Product, 'priceMicros' | 'currency'>): PriceParams => ({
  price_micros: p.priceMicros ?? 0,
  currency: p.currency ?? '',
});

/**
 * Only a store order id (e.g. `GPA.1234-...`) is logged. A purchase token is long and secret-like, so anything that
 * looks like one is dropped (the adapter falls back to the token when the store gave no order id).
 */
const safeTransactionId = (id: string) => (id.length <= 40 ? id : '');

export class PurchaseService {
  private save: EntitlementSave = emptyEntitlements();
  private loaded: Promise<void> | null = null;
  private queue: Promise<unknown> = Promise.resolve();
  private subscribers = new Set<() => void>();
  private unsubscribeStore: (() => void) | null = null;
  private productList: Promise<Product[]> | null = null;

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

  /** The store's products (cached; an empty or failed answer is retried next call). Empty with the flag off. */
  products(): Promise<Product[]> {
    if (!this.storeCallsAllowed) return Promise.resolve([]);
    this.productList ??= this.deps.commerce.listProducts().then(
      (list) => {
        if (list.length === 0) this.productList = null;
        return list;
      },
      (e: unknown) => {
        this.report(e, 'iap_products');
        this.productList = null;
        return [];
      },
    );
    return this.productList;
  }

  /** Funnel params shared by every offer/purchase event. */
  funnel(sku: string, placement: OfferPlacement): FunnelBase {
    return { product_id: sku, placement, app_version: this.deps.appVersion };
  }

  /** The Restore buttons and app start. */
  restore(source: RestoreSource): Promise<RestoreSummary> {
    return this.restoreFrom(source);
  }

  /** `null` re-derives from history without logging `restore_success` (not a user restore, keeps the funnel clean). */
  private restoreFrom(source: RestoreSource | null): Promise<RestoreSummary> {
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
      if (source !== null && (source !== 'start' || granted.length > 0))
        this.deps.analytics.logEvent('restore_success', {
          product_id: EXTRA_SKU,
          app_version: this.deps.appVersion,
          source,
          restored_count: granted.length,
        });
      return { ok: true, granted };
    });
  }

  /** A buy button. Grants only a paid purchase; pending, cancelled and failed grant nothing. */
  buy(product: Product, placement: OfferPlacement): Promise<PurchaseOutcome> {
    const sku = product.sku;
    const base = this.funnel(sku, placement);
    return this.serial(async () => {
      await this.load();
      if (!this.storeCallsAllowed) return { status: 'unavailable' } as const;
      if (this.owns(sku)) return { status: 'already_owned' } as const;
      this.deps.analytics.logEvent('purchase_start', { ...base, ...priceParams(product) });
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
      if (outcome.status === 'purchased') {
        const price = priceParams(product);
        const value = price.price_micros / 1_000_000;
        const transaction_id = safeTransactionId(outcome.purchase.transactionId);
        this.deps.analytics.logEvent('purchase_success', {
          ...base,
          ...price,
          value,
          transaction_id,
          is_restore: false,
        });
        // The GA4 standard event, so revenue reports work without a custom mapping.
        this.deps.analytics.logEvent('purchase', { product_id: sku, currency: price.currency, value, transaction_id });
      } else if (outcome.status === 'cancelled') this.deps.analytics.logEvent('purchase_cancel', base);
      else this.deps.analytics.logEvent('purchase_fail', { ...base, error_code: failCode(outcome) });
      return outcome;
    }).then(async (outcome) => {
      // The store says it's owned but this device didn't know: re-derive from history.
      if (outcome.status === 'already_owned' && !this.owns(sku)) await this.restoreFrom(null);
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

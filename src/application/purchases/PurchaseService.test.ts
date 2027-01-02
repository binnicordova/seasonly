// Ported from Trophy Lake (`src/state/purchases.test.ts`, PR #42); keep the two in step.
import type { CommerceRepo, Product, PurchaseOutcome, StorePurchase } from '../ports/CommerceRepo';
import type { FeatureFlagValues } from '../ports/FeatureFlags';
import type { KeyValueStore } from '../ports/KeyValueStore';
import { ENTITLEMENTS_KEY, PurchaseService } from './PurchaseService';

const SKU = 'seasonly_extras';
const product: Product = {
  sku: SKU,
  title: 'Seasonly Extras',
  priceLabel: '$4.99',
  priceMicros: 4_990_000,
  currency: 'USD',
};
const paid = (over: Partial<StorePurchase> = {}): StorePurchase => ({
  sku: SKU,
  transactionId: 'GPA.1',
  purchasedAt: 1,
  state: 'purchased',
  needsFinish: true,
  ...over,
});

class MemoryStore implements KeyValueStore {
  data = new Map<string, string>();
  async getItem(key: string) {
    return this.data.get(key) ?? null;
  }
  async setItem(key: string, value: string) {
    this.data.set(key, value);
  }
}

function setup(
  opts: { flag?: boolean; outcome?: PurchaseOutcome; history?: StorePurchase[]; storage?: MemoryStore } = {},
) {
  const calls: string[] = [];
  const storage = opts.storage ?? new MemoryStore();
  const commerce: CommerceRepo = {
    purchasesOpen: true,
    listProducts: async () => [product],
    purchase: jest.fn(async (): Promise<PurchaseOutcome> => {
      calls.push('purchase');
      return opts.outcome ?? { status: 'purchased', purchase: paid() };
    }),
    restore: jest.fn(async () => {
      calls.push('restore');
      return opts.history ?? [];
    }),
    finish: jest.fn(async (p: StorePurchase) => {
      calls.push(`finish:${p.transactionId}:saved=${(await storage.getItem(ENTITLEMENTS_KEY)) !== null}`);
    }),
    onPurchaseUpdate: () => () => undefined,
  };
  const flags: FeatureFlagValues = {
    purchases_enabled: opts.flag ?? true,
    extras_sheet_enabled: true,
    extras_sheet_cooldown_days: 3,
  };
  const analytics = { logEvent: jest.fn() };
  const onError = jest.fn();
  const service = new PurchaseService({
    commerce,
    flags: { get: (k) => flags[k] },
    storage,
    analytics,
    clock: { now: () => 42 },
    appVersion: '1.1.0',
    onError,
  });
  const eventNames = () => analytics.logEvent.mock.calls.map((c) => c[0]);
  return { service, commerce, calls, storage, analytics, onError, eventNames };
}

describe('PurchaseService', () => {
  it('grants, saves, and only then acknowledges a paid purchase', async () => {
    const { service, calls, storage, analytics } = setup();
    expect(await service.buy(product, 'palette_card')).toMatchObject({ status: 'purchased' });
    expect(service.owns(SKU)).toBe(true);
    expect(calls).toEqual(['purchase', 'finish:GPA.1:saved=true']);
    expect(JSON.parse((await storage.getItem(ENTITLEMENTS_KEY))!)).toEqual({
      owned: { [SKU]: 42 },
      grantedTransactions: [],
    });
    expect(analytics.logEvent).toHaveBeenCalledWith('purchase_success', {
      product_id: SKU,
      placement: 'palette_card',
      app_version: '1.1.0',
      price_micros: 4_990_000,
      currency: 'USD',
      value: 4.99,
      transaction_id: 'GPA.1',
      is_restore: false,
    });
    expect(analytics.logEvent).toHaveBeenCalledWith('purchase', {
      product_id: SKU,
      currency: 'USD',
      value: 4.99,
      transaction_id: 'GPA.1',
    });
  });

  it.each<[PurchaseOutcome, string]>([
    [{ status: 'pending' }, 'purchase_fail'],
    [{ status: 'cancelled' }, 'purchase_cancel'],
    [{ status: 'failed', reason: 'x' }, 'purchase_fail'],
  ])('grants nothing for %o and logs %s', async (outcome, event) => {
    const { service, commerce, eventNames } = setup({ outcome });
    await service.buy(product, 'palette_sheet');
    expect(service.owns(SKU)).toBe(false);
    expect(commerce.finish).not.toHaveBeenCalled();
    expect(eventNames()).toEqual(['purchase_start', event]);
  });

  it('does not acknowledge when the save fails, so the next restore grants it again', async () => {
    const storage = new MemoryStore();
    storage.setItem = () => Promise.reject(new Error('disk full'));
    const { service, commerce, onError } = setup({ storage });
    await service.buy(product, 'palette_card');
    expect(commerce.finish).not.toHaveBeenCalled();
    expect(onError).toHaveBeenCalledWith(expect.any(Error), { during: 'entitlements_save' });
  });

  it('restores on start after a reinstall and logs it', async () => {
    const { service, analytics } = setup({ history: [paid({ needsFinish: false })] });
    expect(await service.start()).toEqual({ ok: true, granted: [SKU] });
    expect(service.owns(SKU)).toBe(true);
    expect(analytics.logEvent).toHaveBeenCalledWith('restore_success', {
      product_id: SKU,
      app_version: '1.1.0',
      source: 'start',
      restored_count: 1,
    });
  });

  it('a second device-side purchase of an owned item is refused without a store call', async () => {
    const { service, commerce } = setup({ history: [paid()] });
    await service.start();
    expect(await service.buy(product, 'palette_card')).toEqual({ status: 'already_owned' });
    expect(commerce.purchase).not.toHaveBeenCalled();
  });

  it('store says already owned: re-derives from history without logging a restore', async () => {
    const { service, commerce, eventNames } = setup({ outcome: { status: 'already_owned' }, history: [paid()] });
    expect(await service.buy(product, 'locked_wallpaper')).toEqual({ status: 'already_owned' });
    expect(commerce.restore).toHaveBeenCalledTimes(1);
    expect(service.owns(SKU)).toBe(true);
    expect(eventNames()).not.toContain('restore_success');
  });

  it('flag off: no store calls at all, and owned items stay owned', async () => {
    const storage = new MemoryStore();
    await storage.setItem(ENTITLEMENTS_KEY, JSON.stringify({ owned: { [SKU]: 1 }, grantedTransactions: [] }));
    const { service, commerce } = setup({ flag: false, storage });
    expect(service.storeCallsAllowed).toBe(false);
    expect(await service.start()).toEqual({ ok: false, granted: [] });
    expect(await service.buy(product, 'palette_card')).toEqual({ status: 'unavailable' });
    expect(await service.restore('settings')).toEqual({ ok: false, granted: [] });
    expect(commerce.purchase).not.toHaveBeenCalled();
    expect(commerce.restore).not.toHaveBeenCalled();
    expect(service.owns(SKU)).toBe(true);
  });
});

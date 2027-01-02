// Ported from Trophy Lake (`src/data/adapters/iap/ExpoIapCommerce.test.ts`, PR #42); keep the two in step.
import { ExpoIapCommerce } from './ExpoIapCommerce';

jest.mock('expo-constants', () => ({
  __esModule: true,
  default: { executionEnvironment: 'standalone' },
  ExecutionEnvironment: { StoreClient: 'storeClient' },
}));

function fakeIap() {
  let onUpdate: (p: unknown) => void = () => undefined;
  let onError: (e: unknown) => void = () => undefined;
  const iap = {
    initConnection: jest.fn(async () => true),
    fetchProducts: jest.fn(async () => [
      { id: 'seasonly_extras', title: 'Seasonly Extras', displayPrice: 'S/ 18.90', price: 18.9, currency: 'PEN' },
      { id: 'other', title: 'x', displayPrice: '$1' },
    ]),
    requestPurchase: jest.fn(async () => null),
    finishTransaction: jest.fn(async () => undefined),
    getAvailablePurchases: jest.fn(async () => []),
    purchaseUpdatedListener: jest.fn((l: (p: unknown) => void) => {
      onUpdate = l;
      return { remove: () => undefined };
    }),
    purchaseErrorListener: jest.fn((l: (e: unknown) => void) => {
      onError = l;
      return { remove: () => undefined };
    }),
  };
  return { iap, emit: (p: unknown) => onUpdate(p), fail: (e: unknown) => onError(e) };
}

const playPurchase = {
  productId: 'seasonly_extras',
  id: 'x',
  transactionId: 'GPA.1',
  purchaseToken: 'tok',
  purchaseState: 'purchased',
  transactionDate: 5,
  isAcknowledgedAndroid: false,
  platform: 'android',
};

const tick = () => new Promise<void>((r) => setImmediate(r));

describe('ExpoIapCommerce', () => {
  it('lists only our products with the store price string as is', async () => {
    const { iap } = fakeIap();
    expect(await new ExpoIapCommerce(iap as never).listProducts()).toEqual([
      {
        sku: 'seasonly_extras',
        title: 'Seasonly Extras',
        priceLabel: 'S/ 18.90',
        priceMicros: 18_900_000,
        currency: 'PEN',
      },
    ]);
  });

  it('resolves a purchase from the listener and acknowledges it with the raw purchase', async () => {
    const { iap, emit } = fakeIap();
    const c = new ExpoIapCommerce(iap as never);
    const pending = c.purchase('seasonly_extras');
    await tick();
    emit(playPurchase);
    const outcome = await pending;
    expect(outcome).toEqual({
      status: 'purchased',
      purchase: {
        sku: 'seasonly_extras',
        transactionId: 'GPA.1',
        purchasedAt: 5,
        state: 'purchased',
        needsFinish: true,
      },
    });
    if (outcome.status === 'purchased') await c.finish(outcome.purchase, false);
    expect(iap.finishTransaction).toHaveBeenCalledWith({ purchase: playPurchase, isConsumable: false });
  });

  it.each([
    ['user-cancelled', { status: 'cancelled' }],
    ['already-owned', { status: 'already_owned' }],
    ['network-error', { status: 'failed', reason: 'network-error' }],
  ])('maps a %s error', async (code, expected) => {
    const { iap, fail } = fakeIap();
    const c = new ExpoIapCommerce(iap as never);
    const pending = c.purchase('seasonly_extras');
    await tick();
    fail({ code, message: 'x', productId: 'seasonly_extras' });
    expect(await pending).toEqual(expected);
  });

  it('hands late purchases to onPurchaseUpdate and skips acknowledging acknowledged ones', async () => {
    const { iap, emit } = fakeIap();
    const c = new ExpoIapCommerce(iap as never);
    const seen: unknown[] = [];
    c.onPurchaseUpdate((p) => seen.push(p));
    await c.restore();
    emit({ ...playPurchase, isAcknowledgedAndroid: true });
    expect(seen).toEqual([expect.objectContaining({ sku: 'seasonly_extras', needsFinish: false })]);
    await c.finish(seen[0] as never, false);
    expect(iap.finishTransaction).not.toHaveBeenCalled();
  });
});

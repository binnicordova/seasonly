import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import type { OfferPlacement, RestoreSource } from '../../application/analytics/events';
import type { Product } from '../../application/ports/CommerceRepo';
import { priceParams } from '../../application/purchases/PurchaseService';
import { EXTRA_SKU } from '../../domain/purchases/catalog';
import { useApp } from '../providers/AppProvider';

/** Offer copy, word for word from the revenue plan (AIN-202). No timers, discounts or urgency. */
export const EXTRAS_COPY = {
  title: 'Seasonly Extras',
  pitch:
    'Your extended palette with best neutrals, best accents and colours to avoid, plus HD palette cards and a phone wallpaper.',
  buy: (price: string) => `Unlock Extras · ${price}`,
  notNow: 'Not now',
  subLine: 'One-time purchase. No subscription. No account needed.',
  restore: 'Restore purchases',
  error: "Purchase didn't go through. You weren't charged. Try again.",
  pending: 'Payment pending. Extras unlock as soon as it completes.',
  restored: 'Purchases restored.',
  nothingToRestore: 'No purchases found for this store account.',
  restoreFailed: "Couldn't reach the store. Try again.",
};

const noSubscribe = () => () => undefined;
const viewedThisSession = new Set<OfferPlacement>();

/** Ownership, the store product, and the buy / restore / close actions for the Extras offer. */
export function useExtras() {
  const { purchases, services } = useApp();
  const owned = useSyncExternalStore(purchases?.subscribe ?? noSubscribe, () => purchases?.owns(EXTRA_SKU) ?? false);
  const [product, setProduct] = useState<Product | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const inFlight = useRef(false);

  useEffect(() => {
    if (!purchases) return;
    let alive = true;
    void purchases.products().then((list) => {
      if (alive) setProduct(list.find((p) => p.sku === EXTRA_SKU) ?? null);
    });
    return () => {
      alive = false;
    };
  }, [purchases]);

  /** Buyable here: a store, the flag on, a store price, not owned. Expo Go never gets here. */
  const available = Boolean(purchases?.storeCallsAllowed && product && !owned);
  const canRestore = Boolean(purchases?.storeCallsAllowed);

  const once = useCallback(async (work: () => Promise<void>) => {
    if (inFlight.current) return;
    inFlight.current = true;
    setBusy(true);
    setMessage(null);
    try {
      await work();
    } finally {
      inFlight.current = false;
      setBusy(false);
    }
  }, []);

  const buy = useCallback(
    (placement: OfferPlacement) =>
      once(async () => {
        if (!purchases || !product) return;
        services?.analytics.logEvent('offer_tap', { ...purchases.funnel(EXTRA_SKU, placement), cta: 'buy' });
        const outcome = await purchases.buy(product, placement);
        if (outcome.status === 'pending') setMessage(EXTRAS_COPY.pending);
        else if (outcome.status === 'failed' || outcome.status === 'unavailable') setMessage(EXTRAS_COPY.error);
        else if (outcome.status === 'already_owned' && purchases.owns(EXTRA_SKU)) setMessage(EXTRAS_COPY.restored);
      }),
    [once, purchases, product, services],
  );

  const restore = useCallback(
    (source: RestoreSource) =>
      once(async () => {
        if (!purchases) return;
        const r = await purchases.restore(source);
        if (!r.ok) setMessage(EXTRAS_COPY.restoreFailed);
        else setMessage(purchases.owns(EXTRA_SKU) ? EXTRAS_COPY.restored : EXTRAS_COPY.nothingToRestore);
      }),
    [once, purchases],
  );

  const logClose = useCallback(
    (placement: OfferPlacement) => {
      if (purchases)
        services?.analytics.logEvent('offer_tap', { ...purchases.funnel(EXTRA_SKU, placement), cta: 'close' });
    },
    [purchases, services],
  );

  return { owned, product, available, canRestore, busy, message, buy, restore, logClose };
}

/** Logs `offer_view` once the offer has been visible for 1 s, once per placement per app session. */
export function useOfferView(placement: OfferPlacement, visible: boolean, product: Product | null) {
  const { purchases, services } = useApp();
  useEffect(() => {
    if (!visible || !product || !purchases || viewedThisSession.has(placement)) return;
    const timer = setTimeout(() => {
      viewedThisSession.add(placement);
      services?.analytics.logEvent('offer_view', {
        ...purchases.funnel(EXTRA_SKU, placement),
        ...priceParams(product),
      });
    }, 1000);
    return () => clearTimeout(timer);
  }, [placement, visible, product, purchases, services]);
}

// Same shape as Trophy Lake's `src/data/CommerceRepo.ts` (PR #42), so both apps' purchase code stays in step.
import type { StorePurchase } from '../../domain/purchases/storePurchase';

export type { StorePurchase };

export interface Product {
  sku: string;
  title: string;
  /** The store's own localized price string (e.g. "$2.99", "S/ 11.90"). Shown exactly as given. */
  priceLabel: string;
  /** Price in micro-units (1,000,000 = 1 unit), for analytics only. Null when the store didn't say. */
  priceMicros: number | null;
  /** ISO 4217 code, e.g. "USD". Null when the store didn't say. */
  currency: string | null;
}

/**
 * - `unavailable`: no store here (Expo Go, purchases switched off, billing unavailable).
 * - `purchased`: paid. The caller grants, saves, then calls `finish`.
 * - `pending`: the payment isn't complete yet (e.g. cash at a shop). Not granted until it completes.
 * - `already_owned`: the store says the user owns it. The caller restores.
 */
export type PurchaseOutcome =
  | { status: 'unavailable' }
  | { status: 'purchased'; purchase: StorePurchase }
  | { status: 'pending' }
  | { status: 'cancelled' }
  | { status: 'already_owned' }
  | { status: 'failed'; reason: string };

export interface CommerceRepo {
  /** True when real purchases can be made here (a store or development build with billing). */
  readonly purchasesOpen: boolean;
  /** Products the store returned. Unknown or unavailable products are left out. */
  listProducts(): Promise<Product[]>;
  purchase(sku: string): Promise<PurchaseOutcome>;
  /** The on-device purchase history (`getAvailablePurchases`): what the user owns, plus unfinished transactions. */
  restore(): Promise<StorePurchase[]>;
  /** Acknowledges (non-consumable) or consumes (consumable) a purchase, after it was granted and saved. */
  finish(purchase: StorePurchase, consumable: boolean): Promise<void>;
  /** Purchases that complete outside a `purchase` call (a pending payment that clears later). Returns an unsubscribe. */
  onPurchaseUpdate(listener: (purchase: StorePurchase) => void): () => void;
}

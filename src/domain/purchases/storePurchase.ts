/** A purchase from the store, vendor-neutral. Nothing is granted for `pending`. */
export interface StorePurchase {
  sku: string;
  /** Stable per transaction: the order/transaction id, else the purchase token. */
  transactionId: string;
  /** Milliseconds since epoch. */
  purchasedAt: number;
  state: 'purchased' | 'pending' | 'unknown';
  /** The store still waits for finishTransaction (Play: not acknowledged or not consumed yet). */
  needsFinish: boolean;
}

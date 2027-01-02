// The real in-app products Seasonly sells (v1.1.0, AIN-201). One place lists them, so the store adapter, the
// entitlement logic and the tests agree. Product ids must match the Play Console products exactly. Prices are
// never set here: the UI shows the store's localized price string.
// Same shape as Trophy Lake's `src/config/iapCatalog.ts` so both apps stay easy to maintain.

/**
 * - `non_consumable`: bought once, owned forever, restored from the store's purchase history.
 * - `consumable`: granted once per store transaction, then consumed so it can be bought again.
 */
export type IapKind = 'non_consumable' | 'consumable';

export interface IapProductDef {
  sku: string;
  kind: IapKind;
}

/**
 * Seasonly Extras: one-time unlock of the extended palette, HD palette cards and a phone wallpaper ($4.99, set in Play
 * Console). Spec: the `revenue-plan` on AIN-202, forwarded on AIN-201.
 */
export const EXTRA_SKU = 'seasonly_extras';

export const IAP_PRODUCTS = [{ sku: EXTRA_SKU, kind: 'non_consumable' }] as const satisfies readonly IapProductDef[];

export type IapSku = (typeof IAP_PRODUCTS)[number]['sku'];

export const IAP_SKUS: readonly string[] = IAP_PRODUCTS.map((p) => p.sku);

export function iapKind(sku: string): IapKind | null {
  return IAP_PRODUCTS.find((p) => p.sku === sku)?.kind ?? null;
}

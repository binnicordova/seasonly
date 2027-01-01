import type { FeatureFlags, FeatureFlagValues } from '../../application/ports/FeatureFlags';

/**
 * The bundled flag values. Change one here and ship it with `eas update` (see docs/release.md) to flip it over the
 * air on every binary with the same runtime version.
 *
 * `purchases_enabled` stays `false` until Seasonly's first paid extra (product id, placement, copy) is defined by
 * the revenue plan (AIN-200) and created in Play Console; the catalog holds a placeholder id until then.
 */
export const FLAG_DEFAULTS: FeatureFlagValues = {
  purchases_enabled: false,
};

export function createBundledFlags(values: FeatureFlagValues = FLAG_DEFAULTS): FeatureFlags {
  return { get: (key) => values[key] };
}

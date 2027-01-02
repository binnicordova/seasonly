import type { FeatureFlags, FeatureFlagValues } from '../../application/ports/FeatureFlags';

/**
 * The bundled flag values. Change one here and ship it with `eas update` (see docs/release.md) to flip it over the
 * air on every binary with the same runtime version.
 *
 * These stand in for Remote Config keys (Seasonly has no Firebase): an OTA update is the switch.
 */
export const FLAG_DEFAULTS: FeatureFlagValues = {
  purchases_enabled: true,
  extras_sheet_enabled: true,
  extras_sheet_cooldown_days: 3,
};

export function createBundledFlags(values: FeatureFlagValues = FLAG_DEFAULTS): FeatureFlags {
  return { get: (key) => values[key] };
}

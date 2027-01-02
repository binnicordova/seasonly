/** Feature flags. Bundled in the JS, so an EAS Update (OTA) can flip them without a store build. */
export interface FeatureFlagValues {
  /**
   * Kill-switch for real in-app purchases (v1.1.0+). Ship `false` in an EAS Update to turn purchases off over
   * the air: offers and Restore hide, no store calls are made, and owned extras stay owned.
   */
  purchases_enabled: boolean;
  /** The one automatic Extras bottom sheet on "My palette". `false` leaves only the always-visible card. */
  extras_sheet_enabled: boolean;
  /** Minimum days between two automatic Extras sheets. */
  extras_sheet_cooldown_days: number;
}

export interface FeatureFlags {
  get<K extends keyof FeatureFlagValues>(key: K): FeatureFlagValues[K];
}

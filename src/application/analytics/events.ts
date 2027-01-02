/**
 * Typed analytics events. The AIN-9 analytics-plan document was not accessible
 * when this was built, so names follow GA4 conventions (snake_case,
 * <= 40 chars, params are flat primitives). See README "Decisions".
 */
import type { SeasonId } from '../../domain/season/seasonId';

export type ShareMethod = 'image' | 'text';

export interface AnalyticsEvents {
  app_open: { has_result: boolean };
  onboarding_start: Record<string, never>;
  onboarding_complete: Record<string, never>;
  quiz_start: { is_retake: boolean };
  quiz_answer: { question_id: string; option_id: string; question_index: number };
  quiz_complete: { season: SeasonId; duration_ms: number; is_retake: boolean };
  result_view: { season: SeasonId };
  palette_view: { season: SeasonId };
  share_tap: { season: SeasonId; source: 'result' | 'home' };
  /**
   * Share sheet was shown. `confirmed` is true only when the platform reports an actual
   * share (RN Share on iOS). expo-sharing and Android can't tell share from dismiss, so
   * do not treat this event as a completed share.
   */
  share_sheet_opened: { season: SeasonId; method: ShareMethod; confirmed: boolean };
  invite_tap: { season: SeasonId | 'none'; source: 'result' | 'home' };
  /** Invite share sheet shown; `confirmed` only true on iOS when the user actually shared. */
  invite_sheet_opened: { confirmed: boolean };
  referral_open: { ref_code: string; inviter_season: string };
  retake_quiz: Record<string, never>;
  // Monetization funnel (v1.1.0, AIN-201; spec: `revenue-plan` on AIN-202). They only fire where a store exists, so
  // Expo Go (UnavailableCommerce) never sends them. No PII: never a receipt or purchase token.
  offer_view: FunnelBase & PriceParams;
  offer_tap: FunnelBase & { cta: 'buy' | 'close' };
  purchase_start: FunnelBase & PriceParams;
  /** The entitlement was granted. `transaction_id` is the store order id (never the purchase token). */
  purchase_success: FunnelBase & PriceParams & { value: number; transaction_id: string; is_restore: false };
  /** GA4's standard `purchase`, sent with `purchase_success`. */
  purchase: { product_id: string; currency: string; value: number; transaction_id: string };
  purchase_cancel: FunnelBase;
  /** `error_code`: pending, unavailable, already_owned or the store error code (<= 40 chars). */
  purchase_fail: FunnelBase & { error_code: string };
  /** A restore finished (0 allowed). From app start it's only sent when something came back. */
  restore_success: { product_id: string; app_version: string; source: RestoreSource; restored_count: number };
  /** An owner saved an Extras image (HD palette card or wallpaper). */
  extras_export: { season: SeasonId; kind: ExtrasExportKind; method: ShareMethod };
}

export type ExtrasExportKind = 'hd_card' | 'wallpaper';

/** Where the Extras offer was seen or bought (spec placements). */
export type OfferPlacement = 'palette_card' | 'palette_sheet' | 'locked_wallpaper' | 'locked_palette';
export type RestoreSource = 'start' | 'offer' | 'settings';

export interface FunnelBase {
  product_id: string;
  placement: OfferPlacement;
  app_version: string;
}

export interface PriceParams {
  /** Null-safe: 0 and '' when the store didn't return them. */
  price_micros: number;
  currency: string;
}

export type EventName = keyof AnalyticsEvents;

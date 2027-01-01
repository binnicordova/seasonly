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
  // Monetization funnel (v1.1.0, AIN-201). Same names across apps (AIN-200). They only fire where a store exists,
  // so Expo Go (UnavailableCommerce) never sends them.
  offer_view: { product_id: string; placement: OfferPlacement };
  offer_tap: { product_id: string; placement: OfferPlacement };
  purchase_start: { product_id: string; placement: OfferPlacement };
  purchase_success: { product_id: string; placement: OfferPlacement };
  /** `reason`: cancelled, pending, unavailable, already_owned or the store error code (<= 40 chars). */
  purchase_fail: { product_id: string; placement: OfferPlacement; reason: string };
  /** Sent when a restore ran: always from the Restore button, and from app start only when something came back. */
  restore_success: { source: RestoreSource; restored: number };
}

/** Where an offer was seen or bought. `result` = the result screen, after the free season result. */
export type OfferPlacement = 'result' | 'home';
export type RestoreSource = 'start' | 'button';

export type EventName = keyof AnalyticsEvents;

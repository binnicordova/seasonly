/**
 * Typed analytics events. The AIN-9 analytics-plan document was not accessible
 * when this was built, so names follow GA4/Firebase conventions (snake_case,
 * <= 40 chars, params are flat primitives). See README "Decisions".
 */
import type { SeasonId } from '../../domain/season/seasonId';

export type PlanId = 'lifetime' | 'annual';
export type PaywallSource = 'result' | 'home' | 'deeplink';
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
  paywall_view: { source: PaywallSource };
  paywall_plan_select: { plan: PlanId };
  paywall_buy_tap: { plan: PlanId; price: number; currency: 'USD' };
  waitlist_join: { plan: PlanId };
  paywall_dismiss: { source: PaywallSource };
  retake_quiz: Record<string, never>;
}

export type EventName = keyof AnalyticsEvents;

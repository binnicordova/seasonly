import type { QuizResultRecord } from '../../domain/quiz/result';
import type { SeasonId } from '../../domain/season/seasonId';

export interface Profile {
  onboardedAt?: number;
  latestSeasonId?: SeasonId;
  referredBy?: string;
}

export interface ReferralRecord {
  refCode: string;
  inviterSeason?: string;
  openedAt: number;
}

/** On-device history: every quiz result, a small profile and the first referral. Fire-and-forget from the use cases. */
export interface ResultRepository {
  saveResult(userId: string, result: QuizResultRecord): Promise<void>;
  /** Oldest first, capped at the 50 most recent. */
  listResults(userId: string): Promise<QuizResultRecord[]>;
  saveProfile(userId: string, profile: Profile): Promise<void>;
  loadProfile(userId: string): Promise<Profile>;
  saveReferral(userId: string, referral: ReferralRecord): Promise<void>;
  listReferrals(userId: string): Promise<ReferralRecord[]>;
}

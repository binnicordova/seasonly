import type { QuizResultRecord } from '../../domain/quiz/result';
import type { SeasonId } from '../../domain/season/seasonId';
import type { PlanId } from '../analytics/events';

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

export interface WaitlistIntent {
  plan: PlanId;
  price: number;
  createdAt: number;
}

/** Backend writes (Firestore or the local mock). Fire-and-forget from the use cases. */
export interface ResultRepository {
  saveResult(userId: string, result: QuizResultRecord): Promise<void>;
  saveProfile(userId: string, profile: Profile): Promise<void>;
  saveReferral(userId: string, referral: ReferralRecord): Promise<void>;
  saveWaitlistIntent(userId: string, intent: WaitlistIntent): Promise<void>;
}

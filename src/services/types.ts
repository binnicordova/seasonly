import type { Answers, AxisScores, SeasonId } from '../lib/scoring';
import type { AnalyticsEvents, EventName, PlanId } from './analytics-events';

export interface QuizResultRecord {
  seasonId: SeasonId;
  answers: Answers;
  normalized: AxisScores;
  createdAt: number;
}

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

export interface AuthService {
  /** Returns a stable anonymous user id (creates one on first call). */
  getUserId(): Promise<string>;
}

export interface DbService {
  saveResult(userId: string, result: QuizResultRecord): Promise<void>;
  saveProfile(userId: string, profile: Profile): Promise<void>;
  saveReferral(userId: string, referral: ReferralRecord): Promise<void>;
  saveWaitlistIntent(userId: string, intent: WaitlistIntent): Promise<void>;
}

export interface AnalyticsService {
  setUserId(userId: string): void;
  logEvent<E extends EventName>(name: E, params: AnalyticsEvents[E]): void;
}

export interface Services {
  backend: 'firebase' | 'local';
  auth: AuthService;
  db: DbService;
  analytics: AnalyticsService;
}

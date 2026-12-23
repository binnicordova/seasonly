import type { SeasonId } from '../season/seasonId';

/**
 * PLACEHOLDER DOMAIN (AIN-10 growth spec). seasonly.app is not owned/configured yet:
 * it needs a landing page that redirects /i/{code}?s={season} to the store or, when
 * the app is installed, into the app (universal / app links). Founder action; see README.
 */
export const INVITE_WEB_BASE = 'https://seasonly.app';

/** Used in share links before the anonymous user id is known. */
export const ANONYMOUS_REF_CODE = 'ANON';

/**
 * Two link forms:
 * - Shared (what friends receive): https://seasonly.app/i/<REFCODE>?s=<seasonId>
 *   (opens in any browser, even without the app) -> buildShareInviteLink
 * - In-app deep link (handled by the /invite route): seasonly://invite?ref=<REFCODE>&s=<seasonId>
 *   In Expo Go it is exp://<host>/--/invite?... -> infrastructure/linking/deepLinks.ts
 */
export function refCodeFromUserId(userId: string): string {
  const clean = userId.replace(/[^a-zA-Z0-9]/g, '');
  return clean.slice(-8).toUpperCase().padStart(8, '0');
}

/** Sanitises a ref code from an incoming link. Returns '' when there is none. */
export function normalizeRefCode(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  return raw
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
    .slice(0, 16);
}

/** True when the incoming code is the user's own (self-referrals are ignored). */
export function isSelfReferral(refCode: string, userId: string | null): boolean {
  return userId !== null && refCode === refCodeFromUserId(userId);
}

/** Public https invite link put into share text (placeholder domain, see INVITE_WEB_BASE). */
export function buildShareInviteLink(refCode: string, seasonId?: SeasonId): string {
  const path = `${INVITE_WEB_BASE}/i/${encodeURIComponent(refCode)}`;
  return seasonId ? `${path}?s=${encodeURIComponent(seasonId)}` : path;
}

/** Share text. With a season name it is the result share; without one it is an invite. */
export function buildShareMessage(seasonName: string | null, link: string): string {
  if (seasonName) {
    return `I'm a ${seasonName} 🎨 Seasonly found my colour palette in 60 seconds. What's your season? ${link}`;
  }
  return `Find your colour season in 60 seconds with Seasonly 🎨 ${link}`;
}

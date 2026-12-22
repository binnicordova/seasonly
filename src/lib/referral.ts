import * as Linking from 'expo-linking';
import type { SeasonId } from './scoring';

/**
 * PLACEHOLDER DOMAIN (AIN-10 growth spec). seasonly.app is not owned/configured yet:
 * it needs a landing page that redirects /i/{code}?s={season} to the store or, when
 * the app is installed, into the app (universal / app links). Founder action; see README.
 */
export const INVITE_WEB_BASE = 'https://seasonly.app';

/**
 * Two link forms:
 * - Shared (what friends receive): https://seasonly.app/i/<REFCODE>?s=<seasonId>
 *   (opens in any browser, even without the app) -> buildShareInviteLink
 * - In-app deep link (handled by src/app/invite.tsx): seasonly://invite?ref=<REFCODE>&s=<seasonId>
 *   In Expo Go, Linking.createURL produces exp://<host>/--/invite?... -> buildInviteLink
 */
export function refCodeFromUserId(userId: string): string {
  const clean = userId.replace(/[^a-zA-Z0-9]/g, '');
  return clean.slice(-8).toUpperCase().padStart(8, '0');
}

/** App deep link (seasonly:// or exp://…/--/ in Expo Go). Used for testing and future redirects. */
export function buildInviteLink(refCode: string, seasonId?: SeasonId): string {
  const queryParams: Record<string, string> = { ref: refCode };
  if (seasonId) queryParams.s = seasonId;
  return Linking.createURL('invite', { queryParams });
}

/** Public https invite link put into share text (placeholder domain, see INVITE_WEB_BASE). */
export function buildShareInviteLink(refCode: string, seasonId?: SeasonId): string {
  const path = `${INVITE_WEB_BASE}/i/${encodeURIComponent(refCode)}`;
  return seasonId ? `${path}?s=${encodeURIComponent(seasonId)}` : path;
}

export function buildShareMessage(seasonName: string | null, link: string): string {
  if (seasonName) {
    return `I'm a ${seasonName} 🎨 Seasonly found my colour palette in 60 seconds. What's your season? ${link}`;
  }
  return `Find your colour season in 60 seconds with Seasonly 🎨 ${link}`;
}

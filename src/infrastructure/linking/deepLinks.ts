import * as Linking from 'expo-linking';
import type { SeasonId } from '../../domain/season/seasonId';

/** App deep link (seasonly:// or exp://…/--/ in Expo Go). Used for testing and future redirects. */
export function buildInviteLink(refCode: string, seasonId?: SeasonId): string {
  const queryParams: Record<string, string> = { ref: refCode };
  if (seasonId) queryParams.s = seasonId;
  return Linking.createURL('invite', { queryParams });
}

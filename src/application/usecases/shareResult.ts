import { ANONYMOUS_REF_CODE, buildShareInviteLink, buildShareMessage } from '../../domain/referral/referral';
import type { SeasonId } from '../../domain/season/seasonId';
import type { AppServices } from '../ports/AppServices';
import type { CaptureTarget } from '../ports/Sharer';

export type ShareSource = 'result' | 'home';

/** Public https link (placeholder domain) so friends without the app can open it. */
export function shareLink(refCode: string | null, seasonId?: SeasonId): string {
  return buildShareInviteLink(refCode ?? ANONYMOUS_REF_CODE, seasonId);
}

/** Shares the season card image (or text + link as a fallback). */
export async function shareResult(
  deps: Pick<AppServices, 'analytics' | 'sharer'>,
  input: { season: { id: SeasonId; name: string }; refCode: string | null; source: ShareSource; card: CaptureTarget },
): Promise<void> {
  const { season, source } = input;
  const link = shareLink(input.refCode, season.id);
  deps.analytics.logEvent('share_tap', { season: season.id, source });
  const { method, opened, confirmed } = await deps.sharer.shareImage(
    input.card,
    buildShareMessage(season.name, link),
    link,
  );
  if (opened) deps.analytics.logEvent('share_sheet_opened', { season: season.id, method, confirmed });
}

/** Shares a plain invite (text + link). */
export async function inviteFriend(
  deps: Pick<AppServices, 'analytics' | 'sharer'>,
  input: { seasonId: SeasonId | null; refCode: string | null; source: ShareSource },
): Promise<void> {
  const link = shareLink(input.refCode, input.seasonId ?? undefined);
  deps.analytics.logEvent('invite_tap', { season: input.seasonId ?? 'none', source: input.source });
  const { opened, confirmed } = await deps.sharer.shareText(buildShareMessage(null, link), link);
  if (opened) deps.analytics.logEvent('invite_sheet_opened', { confirmed });
}

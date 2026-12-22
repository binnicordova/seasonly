import { useCallback, useRef, useState } from 'react';
import { buildShareInviteLink, buildShareMessage } from '../lib/referral';
import type { Season } from '../lib/seasons';
import { shareCard, shareText } from '../lib/share';
import { useAppState } from '../state/AppState';
import type { ViewHandle } from './ShareCard';

export function useShareActions(season: Season | null, source: 'result' | 'home') {
  const { services, refCode } = useAppState();
  const cardRef = useRef<ViewHandle>(null);
  const [busy, setBusy] = useState(false);

  // Public https link (placeholder domain) so friends without the app can open it.
  const link = buildShareInviteLink(refCode ?? 'ANON', season?.id);

  const shareResult = useCallback(async () => {
    if (!season) return;
    setBusy(true);
    services?.analytics.logEvent('share_tap', { season: season.id, source });
    const { method, opened, confirmed } = await shareCard(cardRef, buildShareMessage(season.name, link), link);
    if (opened) services?.analytics.logEvent('share_sheet_opened', { season: season.id, method, confirmed });
    setBusy(false);
  }, [season, services, source, link]);

  const invite = useCallback(async () => {
    services?.analytics.logEvent('invite_tap', { season: season?.id ?? 'none', source });
    const { opened, confirmed } = await shareText(buildShareMessage(null, link), link);
    if (opened) services?.analytics.logEvent('invite_sheet_opened', { confirmed });
  }, [season, services, source, link]);

  return { cardRef, busy, shareResult, invite, link };
}

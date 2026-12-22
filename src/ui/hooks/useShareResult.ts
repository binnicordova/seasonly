import { useCallback, useRef, useState } from 'react';
import { inviteFriend, shareResult, type ShareSource } from '../../application/usecases/shareResult';
import type { Season } from '../../domain/season/seasons';
import type { ViewHandle } from '../organisms/ShareCard';
import { useApp } from '../providers/AppProvider';

/** Share-card ref plus the share and invite actions for a screen. */
export function useShareResult(season: Season | null, source: ShareSource) {
  const { services, refCode } = useApp();
  const cardRef = useRef<ViewHandle>(null);
  const [busy, setBusy] = useState(false);

  const share = useCallback(async () => {
    if (!season || !services) return;
    setBusy(true);
    await shareResult(services, { season, refCode, source, card: cardRef });
    setBusy(false);
  }, [season, services, refCode, source]);

  const invite = useCallback(async () => {
    if (!services) return;
    await inviteFriend(services, { seasonId: season?.id ?? null, refCode, source });
  }, [season, services, refCode, source]);

  return { cardRef, busy, share, invite };
}

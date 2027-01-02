import { useCallback, useRef, useState } from 'react';
import { inviteFriend, shareResult, type ShareSource } from '../../application/usecases/shareResult';
import { recordShare } from '../../domain/extras/offerSheet';
import type { Season } from '../../domain/season/seasons';
import type { ViewHandle } from '../organisms/ShareCard';
import { useApp } from '../providers/AppProvider';

/**
 * Share-card ref plus the share and invite actions for a screen. Both actions never throw
 * (a cancelled or failed share sheet is just logged) and ignore taps while a sheet is open.
 */
export function useShareResult(season: Season | null, source: ShareSource) {
  const { services, refCode, offerSheet } = useApp();
  const cardRef = useRef<ViewHandle>(null);
  const [busy, setBusy] = useState(false);
  const inFlight = useRef(false);

  const run = useCallback(async (label: string, action: () => Promise<void>, showBusy: boolean) => {
    if (inFlight.current) return;
    inFlight.current = true;
    if (showBusy) setBusy(true);
    try {
      await action();
    } catch (e) {
      console.warn(`[share] ${label} failed`, e);
    } finally {
      inFlight.current = false;
      if (showBusy) setBusy(false);
    }
  }, []);

  const share = useCallback(async () => {
    if (!season || !services) return;
    await run('share', () => shareResult(services, { season, refCode, source, card: cardRef }), true);
    // A share is one of the two signals that the user got value (the Extras sheet may follow, never before).
    void offerSheet?.update(recordShare);
  }, [season, services, refCode, source, run, offerSheet]);

  const invite = useCallback(async () => {
    if (!services) return;
    await run('invite', () => inviteFriend(services, { seasonId: season?.id ?? null, refCode, source }), false);
  }, [season, services, refCode, source, run]);

  return { cardRef, busy, share, invite };
}

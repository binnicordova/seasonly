import { Redirect, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { normalizeRefCode } from '../../domain/referral/referral';
import { useApp } from '../providers/AppProvider';
import { LoadingTemplate } from '../templates/LoadingTemplate';

/** Deep link target: seasonly://invite?ref=<CODE>&s=<seasonId> (Expo Go: exp://…/--/invite?…). The shared https link (https://seasonly.app/i/<CODE>) should redirect here once its landing page exists. */
export function InviteScreen() {
  const { ref, s } = useLocalSearchParams<{ ref?: string; s?: string }>();
  const { loaded, services, recordReferral } = useApp();
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (!loaded) return;
    const code = normalizeRefCode(ref);
    if (code) {
      services?.analytics.logEvent('referral_open', { ref_code: code, inviter_season: s ?? 'unknown' });
      recordReferral(code, s)
        .catch((e) => console.warn('[invite] failed to record referral', e))
        .finally(() => setDone(true));
    } else {
      // No referral code: redirect immediately once state is loaded.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setDone(true);
    }
  }, [loaded, ref, s, services, recordReferral]);

  if (done) return <Redirect href="/" />;
  return <LoadingTemplate />;
}

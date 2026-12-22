import { Redirect, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { useAppState } from '../state/AppState';
import { colors } from '../ui/theme';

/** Deep link target: seasonly://invite?ref=<CODE>&s=<seasonId> (Expo Go: exp://…/--/invite?…). The shared https link (https://seasonly.app/i/<CODE>) should redirect here once its landing page exists. */
export default function Invite() {
  const { ref, s } = useLocalSearchParams<{ ref?: string; s?: string }>();
  const { loaded, services, recordReferral } = useAppState();
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (!loaded) return;
    const code =
      typeof ref === 'string'
        ? ref
            .toUpperCase()
            .replace(/[^A-Z0-9]/g, '')
            .slice(0, 16)
        : '';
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
  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.bg }}>
      <ActivityIndicator color={colors.primary} />
    </View>
  );
}

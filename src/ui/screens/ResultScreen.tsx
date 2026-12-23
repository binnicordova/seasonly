import { Redirect, router } from 'expo-router';
import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import { getSeason } from '../../domain/season/seasons';
import { Button } from '../atoms/Button';
import { Text } from '../atoms/Text';
import { useShareResult } from '../hooks/useShareResult';
import { ShareActions } from '../organisms/ShareActions';
import { ShareCard } from '../organisms/ShareCard';
import { useApp } from '../providers/AppProvider';
import { ScreenTemplate } from '../templates/ScreenTemplate';
import { gap, shadows, space } from '../theme';

export function ResultScreen() {
  const { result, services } = useApp();
  const season = result ? getSeason(result.seasonId) : null;
  const { cardRef, busy, share, invite } = useShareResult(season, 'result');

  useEffect(() => {
    if (season) services?.analytics.logEvent('result_view', { season: season.id });
  }, [season, services]);

  if (!season) return <Redirect href="/" />;

  return (
    <ScreenTemplate background={season.tint} bottomInset>
      <Text variant="subtitle" tone="muted" align="center" style={styles.kicker}>
        You are a
      </Text>
      <Text variant="hero" color={season.accent} align="center">
        {season.name}
      </Text>
      <Text variant="leadRelaxed" align="center" style={styles.desc}>
        {season.description}
      </Text>

      <View style={styles.cardWrap}>
        <ShareCard ref={cardRef} season={season} />
      </View>

      <View style={styles.actions}>
        <ShareActions
          accent={season.accent}
          busy={busy}
          onShare={share}
          onInvite={invite}
          testIDs={{ share: 'share', invite: 'invite' }}
        />
        <Button title="See my full palette" variant="ghost" onPress={() => router.replace('/home')} testID="go-home" />
      </View>
    </ScreenTemplate>
  );
}

const styles = StyleSheet.create({
  kicker: { marginTop: space.md },
  desc: { marginTop: space.sm },
  cardWrap: { marginTop: space.lg, ...shadows.card },
  actions: { marginTop: space.lg, gap: gap.lg },
});

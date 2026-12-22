import { Redirect, router } from 'expo-router';
import { useEffect } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { getSeason } from '../lib/seasons';
import { useAppState } from '../state/AppState';
import { Button } from '../ui/components';
import { ShareCard } from '../ui/ShareCard';
import { colors, space } from '../ui/theme';
import { useShareActions } from '../ui/useShareActions';

export default function Result() {
  const { result, services } = useAppState();
  const season = result ? getSeason(result.seasonId) : null;
  const { cardRef, busy, shareResult, invite } = useShareActions(season, 'result');

  useEffect(() => {
    if (season) services?.analytics.logEvent('result_view', { season: season.id });
  }, [season, services]);

  if (!season) return <Redirect href="/" />;

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: season.tint }]}>
      <ScrollView contentContainerStyle={styles.body}>
        <Text style={styles.kicker}>You are a</Text>
        <Text style={[styles.title, { color: season.accent }]}>{season.name}</Text>
        <Text style={styles.desc}>{season.description}</Text>

        <View style={styles.cardWrap}>
          <ShareCard ref={cardRef} season={season} />
        </View>

        <View style={styles.actions}>
          <Button title="Share my palette" color={season.accent} onPress={shareResult} loading={busy} testID="share" />
          <Button title="Invite a friend" variant="secondary" color={season.accent} onPress={invite} testID="invite" />
          <Button
            title="See my full palette"
            variant="ghost"
            onPress={() => router.replace('/home')}
            testID="go-home"
          />
        </View>

        <View style={styles.pro}>
          <Text style={styles.proTitle}>✨ Seasonly Pro</Text>
          <Text style={styles.proBody}>Makeup shades, hair colours and a shopping guide for {season.name}.</Text>
          <Button
            title="Unlock Pro"
            color={season.accent}
            onPress={() => router.push({ pathname: '/paywall', params: { source: 'result' } })}
            testID="unlock-pro"
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  body: { padding: space.lg, paddingBottom: space.xl * 2 },
  kicker: { fontSize: 18, color: colors.muted, textAlign: 'center', marginTop: space.md },
  title: { fontSize: 40, fontWeight: '800', textAlign: 'center' },
  desc: { fontSize: 16, lineHeight: 23, color: colors.text, textAlign: 'center', marginTop: space.sm },
  cardWrap: {
    marginTop: space.lg,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 6 },
    elevation: 3,
  },
  actions: { marginTop: space.lg, gap: 12 },
  pro: { marginTop: space.xl, padding: space.md, backgroundColor: '#FFFFFFCC', borderRadius: 20, gap: space.sm },
  proTitle: { fontSize: 18, fontWeight: '800', color: colors.text },
  proBody: { fontSize: 15, color: colors.muted },
});

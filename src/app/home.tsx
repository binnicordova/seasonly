import { Redirect, router } from 'expo-router';
import { useEffect } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { getSeason } from '../lib/seasons';
import { useAppState } from '../state/AppState';
import { Button, Card, SwatchGrid } from '../ui/components';
import { ShareCard } from '../ui/ShareCard';
import { colors, space } from '../ui/theme';
import { useShareActions } from '../ui/useShareActions';

export default function Home() {
  const { result, services } = useAppState();
  const season = result ? getSeason(result.seasonId) : null;
  const { cardRef, busy, shareResult, invite } = useShareActions(season, 'home');

  useEffect(() => {
    if (season) services?.analytics.logEvent('palette_view', { season: season.id });
  }, [season, services]);

  if (!season) return <Redirect href="/" />;

  const retake = () => {
    services?.analytics.logEvent('retake_quiz', {});
    router.push('/quiz');
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.body}>
        <Text style={styles.h1}>My palette</Text>
        <Text style={[styles.season, { color: season.accent }]}>{season.name}</Text>
        <Text style={styles.tagline}>{season.tagline}</Text>

        <Card style={styles.section}>
          <Text style={styles.h2}>Your best colours</Text>
          <SwatchGrid swatches={season.best} size={66} />
        </Card>

        <Card style={styles.section}>
          <Text style={styles.h2}>Colours to skip</Text>
          <SwatchGrid swatches={season.avoid} size={56} />
        </Card>

        <Card style={styles.section}>
          <Text style={styles.h2}>Metals</Text>
          <Text style={styles.p}>{season.metals}</Text>
        </Card>

        <View style={[styles.section, styles.actions]}>
          <Button title="Share my palette" color={season.accent} onPress={shareResult} loading={busy} />
          <Button title="Invite a friend" variant="secondary" color={season.accent} onPress={invite} />
        </View>

        <Card style={[styles.section, { backgroundColor: season.tint, borderColor: season.tint }]}>
          <Text style={styles.h2}>✨ Go Pro</Text>
          <Text style={styles.p}>Personal makeup shades, hair colour guide and a 48-colour extended palette.</Text>
          <Button
            title="See Pro"
            color={season.accent}
            style={{ marginTop: space.md }}
            onPress={() => router.push({ pathname: '/paywall', params: { source: 'home' } })}
          />
        </Card>

        <Button title="Retake the quiz" variant="ghost" onPress={retake} style={styles.section} />

        {/* Off-screen copy of the share card, used only for image capture. */}
        <View style={styles.offscreen} pointerEvents="none">
          <ShareCard ref={cardRef} season={season} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  body: { padding: space.lg, paddingBottom: space.xl * 2 },
  h1: { fontSize: 15, fontWeight: '700', color: colors.muted, letterSpacing: 1.5, textTransform: 'uppercase' },
  season: { fontSize: 36, fontWeight: '800', marginTop: 4 },
  tagline: { fontSize: 16, color: colors.muted },
  section: { marginTop: space.md },
  h2: { fontSize: 18, fontWeight: '800', color: colors.text, marginBottom: space.md },
  p: { fontSize: 15, color: colors.text, lineHeight: 21 },
  actions: { gap: 12 },
  offscreen: { position: 'absolute', left: -2000, top: 0 },
});

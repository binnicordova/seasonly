import { router } from 'expo-router';
import { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { SEASONS } from '../lib/seasons';
import { useAppState } from '../state/AppState';
import { Button } from '../ui/components';
import { colors, space } from '../ui/theme';

const PREVIEW = ['light-spring', 'true-summer', 'true-autumn', 'bright-winter'] as const;

const STEPS = [
  { emoji: '🪞', title: 'Answer 10 quick questions', body: 'About your skin, hair, eyes and what you love wearing.' },
  { emoji: '🎨', title: 'Get your colour season', body: 'One of 12 seasons, with the palette that makes you glow.' },
  { emoji: '💌', title: 'Share it', body: 'Send your palette card to friends and compare seasons.' },
];

export default function Onboarding() {
  const { services, completeOnboarding, referredBy } = useAppState();

  useEffect(() => {
    services?.analytics.logEvent('onboarding_start', {});
  }, [services]);

  const start = async () => {
    await completeOnboarding();
    services?.analytics.logEvent('onboarding_complete', {});
    router.replace('/quiz');
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        <View style={styles.hero}>
          <View style={styles.dots}>
            {PREVIEW.map((id) =>
              SEASONS[id].best
                .slice(0, 2)
                .map((s) => <View key={id + s.hex} style={[styles.dot, { backgroundColor: s.hex }]} />),
            )}
          </View>
          <Text style={styles.brand}>Seasonly</Text>
          <Text style={styles.headline}>Discover the colours{'\n'}made for you</Text>
          {referredBy && <Text style={styles.ref}>A friend invited you. Find out if you share a season!</Text>}
        </View>

        <View style={styles.steps}>
          {STEPS.map((s) => (
            <View key={s.title} style={styles.step}>
              <Text style={styles.emoji}>{s.emoji}</Text>
              <View style={{ flex: 1 }}>
                <Text style={styles.stepTitle}>{s.title}</Text>
                <Text style={styles.stepBody}>{s.body}</Text>
              </View>
            </View>
          ))}
        </View>

        <View>
          <Button title="Find my season" onPress={start} testID="start-quiz" />
          <Text style={styles.fine}>Takes about 60 seconds. No sign-up needed.</Text>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  container: { flex: 1, padding: space.lg, justifyContent: 'space-between' },
  hero: { alignItems: 'center', marginTop: space.lg },
  dots: { flexDirection: 'row', flexWrap: 'wrap', width: 200, justifyContent: 'center', gap: 8 },
  dot: { width: 40, height: 40, borderRadius: 20 },
  brand: {
    marginTop: space.lg,
    fontSize: 16,
    fontWeight: '800',
    letterSpacing: 3,
    color: colors.primary,
    textTransform: 'uppercase',
  },
  headline: { marginTop: space.sm, fontSize: 32, fontWeight: '800', textAlign: 'center', color: colors.text },
  ref: { marginTop: space.md, fontSize: 15, color: colors.primary, textAlign: 'center', fontWeight: '600' },
  steps: { gap: space.md },
  step: { flexDirection: 'row', gap: space.md, alignItems: 'center' },
  emoji: { fontSize: 30 },
  stepTitle: { fontSize: 17, fontWeight: '700', color: colors.text },
  stepBody: { fontSize: 14, color: colors.muted, marginTop: 2 },
  fine: { textAlign: 'center', color: colors.muted, marginTop: space.sm, fontSize: 13 },
});

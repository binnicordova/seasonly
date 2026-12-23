import { router } from 'expo-router';
import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import { SEASONS } from '../../domain/season/seasons';
import { Button } from '../atoms/Button';
import { Swatch } from '../atoms/Swatch';
import { Text } from '../atoms/Text';
import { StepRow } from '../molecules/StepRow';
import { useApp } from '../providers/AppProvider';
import { ScreenTemplate } from '../templates/ScreenTemplate';
import { sizes, space } from '../theme';

const PREVIEW = ['light-spring', 'true-summer', 'true-autumn', 'bright-winter'] as const;

const STEPS = [
  { emoji: '🪞', title: 'Answer 10 quick questions', body: 'About your skin, hair, eyes and what you love wearing.' },
  { emoji: '🎨', title: 'Get your colour season', body: 'One of 12 seasons, with the palette that makes you glow.' },
  { emoji: '💌', title: 'Share it', body: 'Send your palette card to friends and compare seasons.' },
];

export function OnboardingScreen() {
  const { services, completeOnboarding, referredBy } = useApp();

  useEffect(() => {
    services?.analytics.logEvent('onboarding_start', {});
  }, [services]);

  const start = async () => {
    try {
      await completeOnboarding();
    } catch (e) {
      // Only the storage write failed; the flag is already set in memory, so carry on.
      console.warn('[onboarding] could not save progress', e);
    }
    services?.analytics.logEvent('onboarding_complete', {});
    router.replace('/quiz');
  };

  return (
    <ScreenTemplate contentStyle={styles.container}>
      <View style={styles.hero}>
        <View style={styles.dots} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
          {PREVIEW.map((id) =>
            SEASONS[id].best
              .slice(0, 2)
              .map((s) => <Swatch key={id + s.hex} hex={s.hex} size={sizes.onboardingDot} round />),
          )}
        </View>
        <Text variant="brand" tone="primary" style={styles.brand}>
          Seasonly
        </Text>
        <Text variant="headline" align="center" style={styles.headline}>
          Discover the colours{'\n'}made for you
        </Text>
        {referredBy && (
          <Text variant="bodyStrong" tone="primary" align="center" style={styles.ref}>
            A friend invited you. Find out if you share a season!
          </Text>
        )}
      </View>

      <View style={styles.steps}>
        {STEPS.map((s) => (
          <StepRow key={s.title} {...s} />
        ))}
      </View>

      <View>
        <Button title="Find my season" onPress={start} testID="start-quiz" />
        <Text variant="caption" tone="muted" align="center" style={styles.fine}>
          Takes about 60 seconds. No sign-up needed.
        </Text>
      </View>
    </ScreenTemplate>
  );
}

const styles = StyleSheet.create({
  // Scrolls (instead of a fixed-height screen) so large Dynamic Type never clips the steps or button.
  container: { flexGrow: 1, justifyContent: 'space-between', gap: space.lg },
  hero: { alignItems: 'center', marginTop: space.lg },
  dots: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    width: sizes.onboardingDots,
    justifyContent: 'center',
    gap: space.sm,
  },
  brand: { marginTop: space.lg },
  headline: { marginTop: space.sm },
  ref: { marginTop: space.md },
  steps: { gap: space.md },
  fine: { marginTop: space.sm },
});

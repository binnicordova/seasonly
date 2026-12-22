import { Redirect, router } from 'expo-router';
import { useEffect } from 'react';
import { StyleSheet } from 'react-native';
import { getSeason } from '../../domain/season/seasons';
import { Button } from '../atoms/Button';
import { Offscreen } from '../atoms/Offscreen';
import { Text } from '../atoms/Text';
import { useShareResult } from '../hooks/useShareResult';
import { Section } from '../molecules/Section';
import { SwatchGrid } from '../molecules/SwatchGrid';
import { ShareActions } from '../organisms/ShareActions';
import { ShareCard } from '../organisms/ShareCard';
import { useApp } from '../providers/AppProvider';
import { ScreenTemplate } from '../templates/ScreenTemplate';
import { sizes, space } from '../theme';

export function HomeScreen() {
  const { result, services } = useApp();
  const season = result ? getSeason(result.seasonId) : null;
  const { cardRef, busy, share, invite } = useShareResult(season, 'home');

  useEffect(() => {
    if (season) services?.analytics.logEvent('palette_view', { season: season.id });
  }, [season, services]);

  if (!season) return <Redirect href="/" />;

  const retake = () => {
    services?.analytics.logEvent('retake_quiz', {});
    router.push('/quiz');
  };

  return (
    <ScreenTemplate bottomInset>
      <Text variant="overline" tone="muted">
        My palette
      </Text>
      <Text variant="display" color={season.accent} style={styles.season}>
        {season.name}
      </Text>
      <Text variant="lead" tone="muted">
        {season.tagline}
      </Text>

      <Section title="Your best colours" style={styles.section}>
        <SwatchGrid swatches={season.best} size={sizes.swatchLarge} />
      </Section>

      <Section title="Colours to skip" style={styles.section}>
        <SwatchGrid swatches={season.avoid} size={sizes.swatchSmall} />
      </Section>

      <Section title="Metals" style={styles.section}>
        <Text variant="bodyRelaxed">{season.metals}</Text>
      </Section>

      <ShareActions accent={season.accent} busy={busy} onShare={share} onInvite={invite} style={styles.section} />

      <Section title="✨ Go Pro" style={[styles.section, { backgroundColor: season.tint, borderColor: season.tint }]}>
        <Text variant="bodyRelaxed">Personal makeup shades, hair colour guide and a 48-colour extended palette.</Text>
        <Button
          title="See Pro"
          color={season.accent}
          style={styles.cta}
          onPress={() => router.push({ pathname: '/paywall', params: { source: 'home' } })}
        />
      </Section>

      <Button title="Retake the quiz" variant="ghost" onPress={retake} style={styles.section} />

      {/* Off-screen copy of the share card, used only for image capture. */}
      <Offscreen>
        <ShareCard ref={cardRef} season={season} />
      </Offscreen>
    </ScreenTemplate>
  );
}

const styles = StyleSheet.create({
  season: { marginTop: space.xs },
  section: { marginTop: space.md },
  cta: { marginTop: space.md },
});

import type { ComponentRef, Ref } from 'react';
import { StyleSheet, View } from 'react-native';
import type { Season } from '../../domain/season/seasons';
import { Swatch } from '../atoms/Swatch';
import { Text } from '../atoms/Text';
import { gap, radius, sizes, space } from '../theme';

/** The image that gets captured and shared. Fixed size so captures are consistent. */
export type ViewHandle = ComponentRef<typeof View>;

export function ShareCard({ season, ref }: { season: Season; ref?: Ref<ViewHandle> }) {
  return (
    <View
      ref={ref}
      collapsable={false}
      style={[styles.card, { backgroundColor: season.tint }]}
      accessible
      accessibilityRole="image"
      accessibilityLabel={`Share card: my colour season is ${season.name}. ${season.tagline}. Colours: ${season.best
        .map((s) => s.name)
        .join(', ')}.`}
    >
      <Text variant="kicker" tone="muted">
        MY COLOUR SEASON
      </Text>
      <Text variant="title" color={season.accent} align="center" style={styles.title}>
        {season.name}
      </Text>
      <Text tone="soft" align="center" style={styles.tagline}>
        {season.tagline}
      </Text>
      <View style={styles.grid}>
        {season.best.map((s) => (
          <Swatch key={s.hex + s.name} hex={s.hex} size={sizes.shareSwatch} cornerRadius={radius.card} />
        ))}
      </View>
      <Text variant="captionStrong" tone="soft" style={styles.footer}>
        {"What's your season? Find out on Seasonly"}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    width: sizes.shareCard,
    padding: space.lg,
    borderRadius: radius.lg,
    alignItems: 'center',
    alignSelf: 'center',
  },
  title: { marginTop: space.tight },
  tagline: { marginTop: space.xs },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: gap.md,
    justifyContent: 'center',
    marginTop: space.ml,
    width: sizes.shareCardGrid,
  },
  footer: { marginTop: space.ml },
});

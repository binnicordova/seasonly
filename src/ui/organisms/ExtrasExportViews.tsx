import type { Ref } from 'react';
import { StyleSheet, View } from 'react-native';
import type { ExtendedPalette } from '../../domain/extras/extendedPalette';
import type { Season } from '../../domain/season/seasons';
import { Swatch } from '../atoms/Swatch';
import { Text } from '../atoms/Text';
import { gap, radius, space } from '../theme';
import type { ViewHandle } from './ShareCard';

/** Layout sizes (points) of the two Extras images. Captured at EXPORT_PX, so they come out sharp. */
const CARD = { width: 360, height: 450 };
const WALL = { width: 360, height: 780 };
export const EXPORT_PX = {
  hdCard: { width: 2160, height: 2700 },
  wallpaper: { width: 1440, height: 3120 },
};

/** HD palette card: the full 18-colour palette on the season tint. Owners only. */
export function HdPaletteCard({
  season,
  palette,
  ref,
}: {
  season: Season;
  palette: ExtendedPalette;
  ref?: Ref<ViewHandle>;
}) {
  return (
    <View ref={ref} collapsable={false} style={[styles.card, { backgroundColor: season.tint }]}>
      <Text variant="kicker" tone="muted">
        MY FULL PALETTE
      </Text>
      <Text variant="title" color={season.accent} align="center" style={styles.title}>
        {season.name}
      </Text>
      <View style={styles.grid}>
        {palette.all.map((s) => (
          <Swatch key={s.hex + s.name} hex={s.hex} size={48} cornerRadius={radius.sm} />
        ))}
      </View>
      <Text variant="captionStrong" tone="soft" style={styles.footer}>
        Seasonly
      </Text>
    </View>
  );
}

/** Phone wallpaper: tall stripes of the palette, with room at the top for the clock. Owners only. */
export function PaletteWallpaper({
  season,
  palette,
  ref,
}: {
  season: Season;
  palette: ExtendedPalette;
  ref?: Ref<ViewHandle>;
}) {
  return (
    <View ref={ref} collapsable={false} style={[styles.wall, { backgroundColor: season.tint }]}>
      <View style={styles.wallGrid}>
        {palette.all.map((s) => (
          <View key={s.hex + s.name} style={[styles.wallChip, { backgroundColor: s.hex }]} />
        ))}
      </View>
      <Text variant="captionStrong" tone="soft" align="center" style={styles.wallName}>
        {season.name}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { ...CARD, alignItems: 'center', padding: space.lg, borderRadius: radius.lg },
  title: { marginTop: space.xs },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: gap.md, marginTop: space.lg },
  footer: { marginTop: 'auto' },
  wall: { ...WALL, paddingTop: 260, paddingHorizontal: space.lg, paddingBottom: space.xl },
  wallGrid: { flex: 1, flexDirection: 'row', flexWrap: 'wrap', gap: gap.sm },
  wallChip: { width: 96, height: 64, borderRadius: radius.card },
  wallName: { marginTop: space.md },
});

import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import type { ExtrasExportKind, OfferPlacement } from '../../application/analytics/events';
import type { ExtendedPalette } from '../../domain/extras/extendedPalette';
import type { Season } from '../../domain/season/seasons';
import { Button } from '../atoms/Button';
import { Card } from '../atoms/Card';
import { Text } from '../atoms/Text';
import { EXTRAS_COPY, useOfferView, type useExtras } from '../hooks/useExtras';
import { SwatchGrid } from '../molecules/SwatchGrid';
import { colors, gap, opacity, radius, sizes, space } from '../theme';

import { ExtrasOffer } from './ExtrasOffer';

type Extras = ReturnType<typeof useExtras>;

/**
 * The always-visible Extras card under the free palette on "My palette". Owners see their extended palette and the
 * two exports; everyone else sees a quiet offer (nothing when it can't be bought here, e.g. Expo Go).
 */
export function ExtrasCard({
  season,
  palette,
  extras,
  onLocked,
  onExport,
  exporting,
  style,
}: {
  season: Season;
  palette: ExtendedPalette;
  extras: Extras;
  onLocked: (placement: Extract<OfferPlacement, 'locked_palette' | 'locked_wallpaper'>) => void;
  onExport: (kind: ExtrasExportKind) => void;
  exporting: ExtrasExportKind | null;
  style?: StyleProp<ViewStyle>;
}) {
  useOfferView('palette_card', extras.available, extras.product);

  if (extras.owned)
    return (
      <Card style={style}>
        <Text variant="section">Your Extras</Text>
        <Group title="Best neutrals" swatches={palette.neutrals} />
        <Group title="Best accents" swatches={palette.accents} />
        <Group title="More shades of your colours" swatches={palette.shades} />
        <Group title="All colours to avoid" swatches={palette.avoid} small />
        <View style={styles.exports}>
          <Button
            title="Save HD palette card"
            variant="secondary"
            color={season.accent}
            loading={exporting === 'hd_card'}
            onPress={() => onExport('hd_card')}
            testID="extras-export-card"
          />
          <Button
            title="Save palette wallpaper"
            variant="secondary"
            color={season.accent}
            loading={exporting === 'wallpaper'}
            onPress={() => onExport('wallpaper')}
            testID="extras-export-wallpaper"
          />
        </View>
      </Card>
    );

  if (!extras.available) return null;

  return (
    <Card style={style}>
      <Text variant="section">{EXTRAS_COPY.title}</Text>
      <View style={styles.locked}>
        <Locked label={`Extended palette · ${palette.all.length} colours`} onPress={() => onLocked('locked_palette')} />
        <Locked label="Palette wallpaper" onPress={() => onLocked('locked_wallpaper')} />
      </View>
      <ExtrasOffer season={season} palette={palette} extras={extras} placement="palette_card" restoreSource="offer" />
    </Card>
  );
}

function Group({ title, swatches, small }: { title: string; swatches: ExtendedPalette['all']; small?: boolean }) {
  return (
    <View style={styles.group}>
      <Text variant="labelStrong" style={styles.groupTitle}>
        {title}
      </Text>
      <SwatchGrid swatches={swatches} size={small ? sizes.swatchSmall : sizes.swatch} />
    </View>
  );
}

function Locked({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${label}, locked. Opens the Extras offer.`}
      style={({ pressed }) => [styles.lockedRow, pressed && { opacity: opacity.pressed }]}
    >
      <Text variant="bodyStrong">🔒 {label}</Text>
      <Text variant="bodyStrong" tone="muted">
        Preview
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  group: { marginTop: space.md },
  groupTitle: { marginBottom: space.sm },
  exports: { marginTop: space.lg, gap: gap.md },
  locked: { marginTop: space.sm, gap: gap.sm, marginBottom: space.md },
  lockedRow: {
    minHeight: sizes.minTouch,
    paddingHorizontal: space.md,
    borderRadius: radius.sm,
    backgroundColor: colors.highlight,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
});

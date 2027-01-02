import { StyleSheet, View } from 'react-native';
import type { OfferPlacement, RestoreSource } from '../../application/analytics/events';
import type { ExtendedPalette } from '../../domain/extras/extendedPalette';
import type { Season } from '../../domain/season/seasons';
import { Button } from '../atoms/Button';
import { Swatch } from '../atoms/Swatch';
import { Text } from '../atoms/Text';
import { TextButton } from '../atoms/TextButton';
import { EXTRAS_COPY, type useExtras } from '../hooks/useExtras';
import { gap, radius, space } from '../theme';

type Extras = ReturnType<typeof useExtras>;

/** The offer body shared by the card and the sheet: a preview, the price button, the honest sub-line and Restore. */
export function ExtrasOffer({
  season,
  palette,
  extras,
  placement,
  restoreSource,
  onNotNow,
}: {
  season: Season;
  palette: ExtendedPalette;
  extras: Extras;
  placement: OfferPlacement;
  restoreSource: RestoreSource;
  onNotNow?: () => void;
}) {
  const { product, busy, message } = extras;
  if (!product) return null;
  // Preview: the shades and neutrals the free palette doesn't have.
  const preview = [...palette.shades, ...palette.neutrals].slice(0, 10);
  return (
    <View>
      <Text variant="bodyRelaxed" tone="soft">
        {EXTRAS_COPY.pitch}
      </Text>
      <View style={styles.preview} accessible accessibilityLabel={`Preview: ${preview.map((s) => s.name).join(', ')}`}>
        {preview.map((s) => (
          <Swatch key={s.hex + s.name} hex={s.hex} size={28} cornerRadius={radius.xs} />
        ))}
      </View>
      <Button
        title={EXTRAS_COPY.buy(product.priceLabel)}
        color={season.accent}
        loading={busy}
        onPress={() => void extras.buy(placement)}
        style={styles.buy}
        testID={`extras-buy-${placement}`}
      />
      {onNotNow && <Button title={EXTRAS_COPY.notNow} variant="ghost" onPress={onNotNow} testID="extras-not-now" />}
      <Text variant="caption" tone="muted" align="center" style={styles.sub}>
        {EXTRAS_COPY.subLine}
      </Text>
      {message && (
        <Text variant="captionStrong" align="center" style={styles.sub} accessibilityLiveRegion="polite">
          {message}
        </Text>
      )}
      <View style={styles.restore}>
        <TextButton
          label={EXTRAS_COPY.restore}
          accessibilityLabel={EXTRAS_COPY.restore}
          variant="caption"
          onPress={() => void extras.restore(restoreSource)}
          testID="extras-restore"
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  preview: { flexDirection: 'row', flexWrap: 'wrap', gap: gap.sm, marginTop: space.md },
  buy: { marginTop: space.md },
  sub: { marginTop: space.sm },
  restore: { alignItems: 'center', marginTop: space.sm },
});

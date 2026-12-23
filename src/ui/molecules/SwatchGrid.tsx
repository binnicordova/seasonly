import { StyleSheet, View } from 'react-native';
import type { Swatch as SwatchData } from '../../domain/season/seasons';
import { Swatch } from '../atoms/Swatch';
import { Text } from '../atoms/Text';
import { gap, sizes, space } from '../theme';

export function SwatchGrid({
  swatches,
  size = sizes.swatch,
  showNames = true,
}: {
  swatches: SwatchData[];
  size?: number;
  showNames?: boolean;
}) {
  return (
    <View style={styles.grid}>
      {swatches.map((s) => (
        <View
          key={s.hex + s.name}
          style={[styles.swatchWrap, { width: size }]}
          accessible
          accessibilityRole="image"
          accessibilityLabel={s.name}
        >
          <Swatch hex={s.hex} size={size} />
          {showNames && (
            <Text variant="tiny" tone="muted" align="center" style={styles.name}>
              {s.name}
            </Text>
          )}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: gap.lg, justifyContent: 'center', alignItems: 'flex-start' },
  swatchWrap: { alignItems: 'center' },
  name: { marginTop: space.xs },
});

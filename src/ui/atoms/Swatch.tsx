import { StyleSheet, View } from 'react-native';
import { colors, hairline, radius } from '../theme';

/** A colour chip. `round` renders a borderless circle (decorative dots). */
export function Swatch({
  hex,
  size,
  round,
  cornerRadius = radius.sm,
}: {
  hex: string;
  size: number;
  round?: boolean;
  cornerRadius?: number;
}) {
  return (
    <View
      style={[
        { width: size, height: size, backgroundColor: hex },
        round ? { borderRadius: size / 2 } : [styles.chip, { borderRadius: cornerRadius }],
      ]}
    />
  );
}

const styles = StyleSheet.create({
  chip: { borderWidth: hairline, borderColor: colors.swatchBorder },
});

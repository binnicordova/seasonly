import type { ReactNode } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import type { Swatch } from '../lib/seasons';
import { colors, radius, space } from './theme';

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'ghost';
  color?: string;
  disabled?: boolean;
  loading?: boolean;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

export function Button({ title, onPress, variant = 'primary', color, disabled, loading, style, testID }: ButtonProps) {
  const bg = variant === 'primary' ? (color ?? colors.primary) : variant === 'secondary' ? colors.card : 'transparent';
  const fg = variant === 'primary' ? colors.primaryText : (color ?? colors.text);
  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={title}
      disabled={disabled || loading}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: bg, opacity: disabled ? 0.4 : pressed ? 0.8 : 1 },
        variant === 'secondary' && { borderWidth: 1.5, borderColor: color ?? colors.border },
        style,
      ]}
    >
      {loading ? <ActivityIndicator color={fg} /> : <Text style={[styles.buttonText, { color: fg }]}>{title}</Text>}
    </Pressable>
  );
}

export function SwatchGrid({
  swatches,
  size = 64,
  showNames = true,
}: {
  swatches: Swatch[];
  size?: number;
  showNames?: boolean;
}) {
  return (
    <View style={styles.grid}>
      {swatches.map((s) => (
        <View key={s.hex + s.name} style={[styles.swatchWrap, { width: size }]}>
          <View style={[styles.swatch, { width: size, height: size, backgroundColor: s.hex }]} />
          {showNames && (
            <Text style={styles.swatchName} numberOfLines={2}>
              {s.name}
            </Text>
          )}
        </View>
      ))}
    </View>
  );
}

export function Card({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[styles.card, style]}>{children}</View>;
}

const styles = StyleSheet.create({
  button: {
    minHeight: 52,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: space.lg,
  },
  buttonText: { fontSize: 17, fontWeight: '700' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, justifyContent: 'center' },
  swatchWrap: { alignItems: 'center' },
  swatch: { borderRadius: radius.sm, borderWidth: StyleSheet.hairlineWidth, borderColor: 'rgba(0,0,0,0.12)' },
  swatchName: { fontSize: 11, color: colors.muted, marginTop: 4, textAlign: 'center' },
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.md,
    padding: space.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
});

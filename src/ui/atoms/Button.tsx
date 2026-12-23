import { ActivityIndicator, Pressable, StyleSheet, type StyleProp, type ViewStyle } from 'react-native';
import { borderWidth, colors, opacity, radius, sizes, space } from '../theme';
import { useTapGuard } from '../hooks/useTapGuard';
import { Text } from './Text';

export interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'ghost';
  /** Season accent: fills primary buttons, outlines/colours secondary and ghost ones. */
  color?: string;
  disabled?: boolean;
  loading?: boolean;
  style?: StyleProp<ViewStyle>;
  testID?: string;
  /** Read by screen readers instead of `title`, when the title alone is ambiguous. */
  accessibilityLabel?: string;
  accessibilityHint?: string;
}

export function Button({
  title,
  onPress,
  variant = 'primary',
  color,
  disabled,
  loading,
  style,
  testID,
  accessibilityLabel,
  accessibilityHint,
}: ButtonProps) {
  // A double tap must not run the action (e.g. navigate) twice.
  const allowTap = useTapGuard();
  const bg = variant === 'primary' ? (color ?? colors.primary) : variant === 'secondary' ? colors.card : 'transparent';
  const fg = variant === 'primary' ? colors.primaryText : (color ?? colors.text);
  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? title}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: Boolean(disabled || loading), busy: Boolean(loading) }}
      disabled={disabled || loading}
      onPress={() => {
        if (allowTap()) onPress();
      }}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: bg, opacity: disabled ? opacity.disabled : pressed ? opacity.pressed : 1 },
        variant === 'secondary' && { borderWidth: borderWidth.regular, borderColor: color ?? colors.border },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={fg} />
      ) : (
        <Text variant="button" color={fg}>
          {title}
        </Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: sizes.buttonHeight,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: space.lg,
    paddingVertical: space.sm,
  },
});

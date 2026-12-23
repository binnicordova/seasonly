import { Pressable, type StyleProp, type TextStyle } from 'react-native';
import { hitSlop, typography } from '../theme';
import { Text } from './Text';

/** A bare text control (Back, Close ✕). */
export function TextButton({
  label,
  accessibilityLabel,
  onPress,
  variant = 'option',
  hidden,
  testID,
  textStyle,
}: {
  label: string;
  accessibilityLabel: string;
  onPress: () => void;
  variant?: keyof typeof typography;
  /** Keeps the layout slot but renders invisibly. */
  hidden?: boolean;
  testID?: string;
  textStyle?: StyleProp<TextStyle>;
}) {
  return (
    <Pressable
      onPress={onPress}
      hitSlop={hitSlop}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      testID={testID}
    >
      <Text variant={variant} tone="muted" style={[textStyle, hidden && { opacity: 0 }]}>
        {label}
      </Text>
    </Pressable>
  );
}

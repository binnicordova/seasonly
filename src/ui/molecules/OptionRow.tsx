import { Pressable, StyleSheet } from 'react-native';
import { Text } from '../atoms/Text';
import { borderWidth, colors, opacity, radius, sizes, space } from '../theme';

/** One selectable answer. */
export function OptionRow({
  label,
  selected,
  onPress,
  testID,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
  testID?: string;
}) {
  return (
    <Pressable
      testID={testID}
      accessibilityRole="radio"
      accessibilityLabel={label}
      accessibilityState={{ selected, checked: selected }}
      onPress={onPress}
      style={({ pressed }) => [styles.option, selected && styles.selected, pressed && { opacity: opacity.pressedSoft }]}
    >
      <Text variant="option" tone={selected ? 'primary' : 'text'}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  option: {
    backgroundColor: colors.card,
    borderRadius: radius.md,
    borderWidth: borderWidth.regular,
    borderColor: colors.border,
    paddingVertical: space.option,
    paddingHorizontal: space.md,
    minHeight: sizes.minTouch,
    justifyContent: 'center',
  },
  selected: { borderColor: colors.primary },
});

import { StyleSheet, View } from 'react-native';
import { Text } from '../atoms/Text';
import { space } from '../theme';

export function StepRow({ emoji, title, body }: { emoji: string; title: string; body: string }) {
  return (
    <View style={styles.step}>
      <Text variant="icon">{emoji}</Text>
      <View style={styles.text}>
        <Text variant="label">{title}</Text>
        <Text variant="bodySmall" tone="muted" style={styles.body}>
          {body}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  step: { flexDirection: 'row', gap: space.md, alignItems: 'center' },
  text: { flex: 1 },
  body: { marginTop: space.xxs },
});

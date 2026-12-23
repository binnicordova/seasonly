import type { ReactNode } from 'react';
import { StyleSheet, type StyleProp, type ViewStyle } from 'react-native';
import { Card } from '../atoms/Card';
import { Text } from '../atoms/Text';
import { space } from '../theme';

/** A titled card. */
export function Section({
  title,
  children,
  style,
}: {
  title: string;
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <Card style={style}>
      <Text variant="section" style={styles.title}>
        {title}
      </Text>
      {children}
    </Card>
  );
}

const styles = StyleSheet.create({
  title: { marginBottom: space.md },
});

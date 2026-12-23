import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, space } from '../theme';

/**
 * Safe area + screen background + padded content. `scroll` content scrolls under an
 * optional fixed `header`; `bottomInset` adds room below the last item.
 */
export function ScreenTemplate({
  children,
  header,
  background = colors.bg,
  scroll = true,
  bottomInset = false,
  contentStyle,
}: {
  children: ReactNode;
  header?: ReactNode;
  background?: string;
  scroll?: boolean;
  bottomInset?: boolean;
  contentStyle?: StyleProp<ViewStyle>;
}) {
  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: background }]}>
      {header}
      {scroll ? (
        <ScrollView contentContainerStyle={[styles.body, bottomInset && styles.bottomInset, contentStyle]}>
          {children}
        </ScrollView>
      ) : (
        <View style={[styles.body, styles.fill, contentStyle]}>{children}</View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  body: { padding: space.lg },
  bottomInset: { paddingBottom: space.xxl },
  fill: { flex: 1 },
});

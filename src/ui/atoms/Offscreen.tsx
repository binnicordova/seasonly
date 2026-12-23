import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { sizes } from '../theme';

/** Renders children off-screen (still laid out), e.g. a share card used only for image capture. */
export function Offscreen({ children }: { children: ReactNode }) {
  return (
    <View
      style={styles.offscreen}
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  offscreen: { position: 'absolute', left: sizes.offscreen, top: 0 },
});

import { StyleSheet, View } from 'react-native';
import { colors, radius, sizes } from '../theme';

/** `progress` is 0..1. */
export function ProgressBar({ progress }: { progress: number }) {
  return (
    <View
      style={styles.track}
      accessible
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 0, max: 100, now: Math.round(progress * 100) }}
    >
      <View style={[styles.fill, { width: `${progress * 100}%` }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  track: { height: sizes.progressTrack, backgroundColor: colors.border, borderRadius: radius.xs },
  fill: { height: sizes.progressTrack, backgroundColor: colors.primary, borderRadius: radius.xs },
});

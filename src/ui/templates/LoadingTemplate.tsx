import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { colors } from '../theme';

/** Full-screen spinner while state loads or a redirect is pending. */
export function LoadingTemplate() {
  return (
    <View style={styles.center}>
      <ActivityIndicator color={colors.primary} />
    </View>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.bg },
});

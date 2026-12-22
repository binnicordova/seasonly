import { Redirect } from 'expo-router';
import { ActivityIndicator, View } from 'react-native';
import { useAppState } from '../state/AppState';
import { colors } from '../ui/theme';

/** Boot gate: routes to onboarding, quiz or home based on local state. */
export default function Index() {
  const { loaded, onboarded, result } = useAppState();
  if (!loaded) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.bg }}>
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }
  if (result) return <Redirect href="/home" />;
  if (onboarded) return <Redirect href="/quiz" />;
  return <Redirect href="/onboarding" />;
}

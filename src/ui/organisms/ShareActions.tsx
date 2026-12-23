import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { Button } from '../atoms/Button';
import { gap } from '../theme';

/** "Share my palette" + "Invite a friend", used on Result and Home. */
export function ShareActions({
  accent,
  busy,
  onShare,
  onInvite,
  testIDs,
  style,
}: {
  accent: string;
  busy: boolean;
  onShare: () => void;
  onInvite: () => void;
  testIDs?: { share: string; invite: string };
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <View style={[styles.actions, style]}>
      <Button title="Share my palette" color={accent} onPress={onShare} loading={busy} testID={testIDs?.share} />
      <Button title="Invite a friend" variant="secondary" color={accent} onPress={onInvite} testID={testIDs?.invite} />
    </View>
  );
}

const styles = StyleSheet.create({
  actions: { gap: gap.lg },
});

import { useEffect } from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { OfferPlacement } from '../../application/analytics/events';
import type { ExtendedPalette } from '../../domain/extras/extendedPalette';
import type { Season } from '../../domain/season/seasons';
import { Text } from '../atoms/Text';
import { EXTRAS_COPY, useOfferView, type useExtras } from '../hooks/useExtras';
import { colors, radius, space } from '../theme';
import { ExtrasOffer } from './ExtrasOffer';

/** The Extras bottom sheet: opened by a locked item, or (rarely, see offerSheet rules) by itself. One tap closes it. */
export function ExtrasSheet({
  season,
  palette,
  extras,
  placement,
  onClose,
}: {
  season: Season;
  palette: ExtendedPalette;
  extras: ReturnType<typeof useExtras>;
  /** Null when closed. */
  placement: OfferPlacement | null;
  /** `bought` is true when it closed because the purchase went through. */
  onClose: (bought: boolean) => void;
}) {
  const insets = useSafeAreaInsets();
  const visible = placement !== null && extras.available;
  useOfferView(placement ?? 'palette_sheet', visible, extras.product);

  // Bought (or restored) while open: close it, the card now shows the Extras.
  useEffect(() => {
    if (placement !== null && extras.owned) onClose(true);
  }, [placement, extras.owned, onClose]);

  if (!placement) return null;
  const dismiss = () => {
    extras.logClose(placement);
    onClose(false);
  };
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={dismiss} statusBarTranslucent>
      <Pressable style={styles.backdrop} onPress={dismiss} accessibilityLabel="Close" accessibilityRole="button" />
      <View style={[styles.sheet, { paddingBottom: insets.bottom + space.md }]} accessibilityViewIsModal>
        <Text variant="headline" color={season.accent}>
          {EXTRAS_COPY.title}
        </Text>
        <View style={styles.body}>
          <ExtrasOffer
            season={season}
            palette={palette}
            extras={extras}
            placement={placement}
            restoreSource="offer"
            onNotNow={dismiss}
          />
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: colors.scrim },
  sheet: {
    backgroundColor: colors.bg,
    borderTopLeftRadius: radius.lg,
    borderTopRightRadius: radius.lg,
    padding: space.lg,
  },
  body: { marginTop: space.sm },
});

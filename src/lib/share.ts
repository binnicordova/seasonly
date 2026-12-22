import type { RefObject } from 'react';
import { Platform, Share } from 'react-native';
import * as Sharing from 'expo-sharing';
import { captureRef } from 'react-native-view-shot';
import type { ShareMethod } from '../services/analytics-events';
import type { ViewHandle } from '../ui/ShareCard';

/**
 * - opened:    the native share sheet was shown.
 * - confirmed: the platform reported that the user actually shared. Only RN `Share`
 *   on iOS (action === sharedAction) can tell us this. expo-sharing (both platforms)
 *   and RN `Share` on Android resolve the same way whether the user shared or
 *   dismissed, so for those `confirmed` is always false.
 */
export interface ShareOutcome {
  method: ShareMethod;
  opened: boolean;
  confirmed: boolean;
}

/**
 * Captures the share card as a PNG and opens the native share sheet.
 * Falls back to RN Share (text + link) when image sharing is unavailable
 * (e.g. web) or capture fails.
 */
export async function shareCard(
  cardRef: RefObject<ViewHandle | null>,
  message: string,
  url: string,
): Promise<ShareOutcome> {
  try {
    if (Platform.OS !== 'web' && cardRef.current && (await Sharing.isAvailableAsync())) {
      const uri = await captureRef(cardRef, { format: 'png', quality: 1, result: 'tmpfile' });
      await Sharing.shareAsync(uri, {
        mimeType: 'image/png',
        UTI: 'public.png',
        dialogTitle: 'Share my Seasonly palette',
      });
      // expo-sharing cannot report whether the user shared or pressed Back.
      return { method: 'image', opened: true, confirmed: false };
    }
  } catch (e) {
    console.warn('[share] image share failed, falling back to text', e);
  }
  return shareText(message, url);
}

export async function shareText(message: string, url: string): Promise<ShareOutcome> {
  try {
    const res = await Share.share(
      Platform.OS === 'ios' ? { message, url } : { message, title: 'Seasonly' },
    );
    // Android always resolves with sharedAction, so only trust it on iOS.
    const confirmed = Platform.OS === 'ios' && res.action === Share.sharedAction;
    return { method: 'text', opened: true, confirmed };
  } catch (e) {
    console.warn('[share] text share failed', e);
    return { method: 'text', opened: false, confirmed: false };
  }
}

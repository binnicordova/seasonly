import { Platform, Share } from 'react-native';
import * as Sharing from 'expo-sharing';
import { captureRef } from 'react-native-view-shot';
import type { CaptureOptions, CaptureTarget, Sharer, ShareOutcome } from '../../application/ports/Sharer';

/**
 * Captures the share card as a PNG and opens the native share sheet.
 * Falls back to RN Share (text + link) when image sharing is unavailable
 * (e.g. web) or capture fails.
 */
export async function shareCard(
  cardRef: CaptureTarget,
  message: string,
  url: string,
  options: CaptureOptions = {},
): Promise<ShareOutcome> {
  try {
    if (Platform.OS !== 'web' && cardRef.current && (await Sharing.isAvailableAsync())) {
      const uri = await captureRef(cardRef as Parameters<typeof captureRef>[0], {
        format: 'png',
        quality: 1,
        result: 'tmpfile',
        ...(options.width ? { width: options.width } : {}),
        ...(options.height ? { height: options.height } : {}),
      });
      await Sharing.shareAsync(uri, {
        mimeType: 'image/png',
        UTI: 'public.png',
        dialogTitle: options.dialogTitle ?? 'Share my Seasonly palette',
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
    const res = await Share.share(Platform.OS === 'ios' ? { message, url } : { message, title: 'Seasonly' });
    // Android always resolves with sharedAction, so only trust it on iOS.
    const confirmed = Platform.OS === 'ios' && res.action === Share.sharedAction;
    return { method: 'text', opened: true, confirmed };
  } catch (e) {
    console.warn('[share] text share failed', e);
    return { method: 'text', opened: false, confirmed: false };
  }
}

export const expoSharer: Sharer = { shareImage: shareCard, shareText };

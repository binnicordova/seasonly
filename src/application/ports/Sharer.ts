import type { ShareMethod } from '../analytics/events';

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

/** A ref to the rendered view to capture as an image (opaque to the application layer). */
export interface CaptureTarget {
  current: unknown;
}

export interface Sharer {
  /** Captures `target` as an image and shares it; falls back to text + link when that isn't possible. */
  shareImage(target: CaptureTarget, message: string, url: string): Promise<ShareOutcome>;
  shareText(message: string, url: string): Promise<ShareOutcome>;
}

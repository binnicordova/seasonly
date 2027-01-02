// Saved state for the one automatic Extras sheet (see `domain/extras/offerSheet.ts` for the rules). On-device only.
import { INITIAL_OFFER_SHEET, parseOfferSheetState, type OfferSheetState } from '../../domain/extras/offerSheet';
import type { KeyValueStore } from '../ports/KeyValueStore';

export const OFFER_SHEET_KEY = 'seasonly:extras-sheet:v1';

export class OfferSheetService {
  private current: OfferSheetState = INITIAL_OFFER_SHEET;
  private loaded: Promise<OfferSheetState> | null = null;

  constructor(private readonly storage: KeyValueStore) {}

  get state(): OfferSheetState {
    return this.current;
  }

  load(): Promise<OfferSheetState> {
    this.loaded ??= this.storage
      .getItem(OFFER_SHEET_KEY)
      .then((raw) => (this.current = parseOfferSheetState(raw)))
      .catch((e: unknown) => {
        console.warn('[extras] sheet state load failed', e);
        return this.current;
      });
    return this.loaded;
  }

  /** Applies `change` after loading and saves it. A failed save keeps the change for this session. */
  async update(change: (s: OfferSheetState) => OfferSheetState): Promise<OfferSheetState> {
    await this.load();
    const next = change(this.current);
    if (next === this.current) return next;
    this.current = next;
    try {
      await this.storage.setItem(OFFER_SHEET_KEY, JSON.stringify(next));
    } catch (e) {
      console.warn('[extras] sheet state save failed', e);
    }
    return next;
  }
}

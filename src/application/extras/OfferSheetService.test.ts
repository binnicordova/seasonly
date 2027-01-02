import { recordPaletteOpen, recordShare } from '../../domain/extras/offerSheet';
import { OFFER_SHEET_KEY, OfferSheetService } from './OfferSheetService';

describe('OfferSheetService', () => {
  it('loads, applies and saves changes', async () => {
    const data = new Map<string, string>([[OFFER_SHEET_KEY, JSON.stringify({ paletteOpens: 1 })]]);
    const storage = {
      getItem: async (k: string) => data.get(k) ?? null,
      setItem: async (k: string, v: string) => void data.set(k, v),
    };
    const service = new OfferSheetService(storage);
    const next = await service.update(recordPaletteOpen);
    expect(next.paletteOpens).toBe(2);
    await service.update(recordShare);
    expect(JSON.parse(data.get(OFFER_SHEET_KEY)!)).toMatchObject({ paletteOpens: 2, shared: true });
  });

  it('keeps the change for the session when saving fails', async () => {
    const service = new OfferSheetService({ getItem: async () => null, setItem: () => Promise.reject(new Error('x')) });
    jest.spyOn(console, 'warn').mockImplementation(() => undefined);
    await service.update(recordShare);
    expect(service.state.shared).toBe(true);
  });
});

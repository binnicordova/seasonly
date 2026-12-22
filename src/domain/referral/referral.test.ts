import {
  buildShareInviteLink,
  buildShareMessage,
  isSelfReferral,
  normalizeRefCode,
  refCodeFromUserId,
} from './referral';

describe('refCodeFromUserId', () => {
  test('takes the last 8 alphanumerics, upper-cased', () => {
    expect(refCodeFromUserId('local_abcdefghij1234')).toBe('GHIJ1234');
  });
  test('pads short ids with zeros', () => {
    expect(refCodeFromUserId('a-b')).toBe('000000AB');
  });
});

describe('normalizeRefCode', () => {
  test('upper-cases, strips symbols and caps at 16 chars', () => {
    expect(normalizeRefCode('ab-c1 2!')).toBe('ABC12');
    expect(normalizeRefCode('x'.repeat(20))).toBe('X'.repeat(16));
  });
  test('returns empty for missing or non-string input', () => {
    expect(normalizeRefCode(undefined)).toBe('');
    expect(normalizeRefCode(['ABC'])).toBe('');
  });
});

describe('isSelfReferral', () => {
  test('matches only the user’s own code', () => {
    expect(isSelfReferral('GHIJ1234', 'local_abcdefghij1234')).toBe(true);
    expect(isSelfReferral('ABCD1234', 'local_abcdefghij1234')).toBe(false);
    expect(isSelfReferral('GHIJ1234', null)).toBe(false);
  });
});

describe('share links and text', () => {
  test('https invite link, with and without a season', () => {
    expect(buildShareInviteLink('ABCD1234', 'true-winter')).toBe('https://seasonly.app/i/ABCD1234?s=true-winter');
    expect(buildShareInviteLink('ABCD1234')).toBe('https://seasonly.app/i/ABCD1234');
  });
  test('result share text names the season and ends with the link', () => {
    const msg = buildShareMessage('True Winter', 'https://x/i/A');
    expect(msg).toContain("I'm a True Winter");
    expect(msg.endsWith('https://x/i/A')).toBe(true);
  });
  test('invite text has no season', () => {
    expect(buildShareMessage(null, 'L')).toBe('Find your colour season in 60 seconds with Seasonly 🎨 L');
  });
});

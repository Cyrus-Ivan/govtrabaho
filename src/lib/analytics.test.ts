import { userOptedOut } from './analytics';

describe('analytics opt-out', () => {
  it('respects Global Privacy Control and Do Not Track', () => {
    expect(userOptedOut({ globalPrivacyControl: true } as unknown as Navigator)).toBe(true);
    expect(userOptedOut({ doNotTrack: '1' } as unknown as Navigator)).toBe(true);
    expect(userOptedOut({ doNotTrack: null } as unknown as Navigator)).toBe(false);
  });
});

import { KeychainTokenStore } from '../src/auth/tokenStore';

describe('KeychainTokenStore', () => {
  it('round-trips refresh metadata through the secure storage adapter', async () => {
    const store = new KeychainTokenStore();
    await store.write({ refreshToken: 'centralton-refresh', refreshExpiresAt: '2026-09-19T00:00:00Z' });

    await expect(store.read()).resolves.toEqual({
      refreshToken: 'centralton-refresh',
      refreshExpiresAt: '2026-09-19T00:00:00Z',
    });

    await store.clear();
    await expect(store.read()).resolves.toBeNull();
  });
});

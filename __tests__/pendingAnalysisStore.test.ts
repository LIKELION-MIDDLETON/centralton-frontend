import {
  KeychainPendingAnalysisStore,
  MemoryPendingAnalysisStore,
} from '../src/storage/pendingAnalysisStore';

describe('pending analysis storage', () => {
  it('keeps an analysis id separate from refresh-token storage and clears it', async () => {
    const store = new MemoryPendingAnalysisStore();
    await expect(store.read()).resolves.toBeNull();
    await store.write('analysis-123');
    await expect(store.read()).resolves.toBe('analysis-123');
    await store.clear();
    await expect(store.read()).resolves.toBeNull();
  });

  it('uses a dedicated Keychain service namespace', async () => {
    const keychain = require('react-native-keychain') as {
      getGenericPassword: jest.Mock;
      setGenericPassword: jest.Mock;
      resetGenericPassword: jest.Mock;
    };
    const store = new KeychainPendingAnalysisStore();
    await store.write('analysis-keychain');
    expect(keychain.setGenericPassword).toHaveBeenCalledWith(
      'centralton-analysis',
      'analysis-keychain',
      { service: expect.stringMatching(/^com\.centralton\.analysis\.pending-id\./) },
    );
    await store.read();
    expect(keychain.getGenericPassword).toHaveBeenCalledWith({
      service: expect.stringMatching(/^com\.centralton\.analysis\.pending-id\./),
    });
    await store.clear();
    expect(keychain.resetGenericPassword).toHaveBeenCalledWith({
      service: expect.stringMatching(/^com\.centralton\.analysis\.pending-id\./),
    });
  });

  it('does not expose one user\'s pending analysis to another scope', async () => {
    const store = new MemoryPendingAnalysisStore();
    store.setScope?.('user-a@example.com');
    await store.write('analysis-a');
    store.setScope?.('user-b@example.com');
    await expect(store.read()).resolves.toBeNull();
    await store.write('analysis-b');
    store.setScope?.('user-a@example.com');
    await expect(store.read()).resolves.toBe('analysis-a');
  });
});

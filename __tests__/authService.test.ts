import type { ApiClient } from '../src/api/client';
import { MemoryTokenStore } from '../src/auth/tokenStore';
import {
  createAuthService,
  createGoogleAuthProvider,
  isAuthCancelledError,
  type GoogleAuthProvider,
} from '../src/services/authService';
import { AuthError } from '../src/types/auth';

const backendSession = {
  tokenType: 'Bearer' as const,
  accessToken: 'centralton-access',
  accessExpiresAt: '2026-08-19T00:00:00Z',
  refreshToken: 'centralton-refresh',
  refreshExpiresAt: '2026-09-19T00:00:00Z',
  user: {
    id: 'user-1',
    email: 'user@example.com',
    name: 'Seoyun',
    onboardingStatus: 'COMPLETED' as const,
  },
};

function fakeApi(request: jest.Mock): ApiClient {
  return {
    request,
    setAccessToken: jest.fn(),
    clearAccessToken: jest.fn(),
  };
}

describe('createAuthService', () => {
  it('exchanges only the Google ID token and stores only the Centralton refresh token', async () => {
    const request = jest.fn().mockResolvedValue(backendSession);
    const tokenStore = new MemoryTokenStore();
    const googleProvider: GoogleAuthProvider = {
      signIn: jest.fn().mockResolvedValue({ idToken: 'google-id-token' }),
      signOut: jest.fn(),
    };
    const service = createAuthService({
      apiClient: fakeApi(request),
      tokenStore,
      googleProvider,
    });

    await expect(service.signInWithGoogle(true)).resolves.toMatchObject({
      onboardingStatus: 'complete',
      accessToken: 'centralton-access',
    });
    expect(request).toHaveBeenCalledWith('/auth/google', expect.objectContaining({
      body: { idToken: 'google-id-token', termsAccepted: true },
      skipAuth: true,
    }));
    await expect(tokenStore.read()).resolves.toEqual({
      refreshToken: 'centralton-refresh',
      refreshExpiresAt: backendSession.refreshExpiresAt,
    });
  });

  it('uses the same exchange endpoint for login without sending termsAccepted', async () => {
    const request = jest.fn().mockResolvedValue(backendSession);
    const service = createAuthService({
      apiClient: fakeApi(request),
      tokenStore: new MemoryTokenStore(),
      googleProvider: {
        signIn: jest.fn().mockResolvedValue({ idToken: 'google-login-token' }),
        signOut: jest.fn(),
      },
    });

    await service.signInWithGoogle();

    expect(request).toHaveBeenCalledWith('/auth/google', expect.objectContaining({
      body: { idToken: 'google-login-token' },
      skipAuth: true,
    }));
  });

  it('maps backend onboarding enum variants during restore', async () => {
    const request = jest.fn().mockResolvedValue({
      ...backendSession,
      user: { ...backendSession.user, onboardingStatus: 'PHOTO_REQUIRED' },
    });
    const tokenStore = new MemoryTokenStore();
    await tokenStore.write({ refreshToken: 'old-refresh' });
    const service = createAuthService({ apiClient: fakeApi(request), tokenStore, googleProvider: {
      signIn: jest.fn(),
      signOut: jest.fn(),
    } });

    await expect(service.restoreSession()).resolves.toMatchObject({ onboardingStatus: 'photo' });
    expect(request).toHaveBeenCalledWith('/auth/refresh', expect.objectContaining({
      body: { refreshToken: 'old-refresh' },
      skipAuth: true,
    }));
  });

  it('keeps a cancelled Google flow silent to the caller', async () => {
    const service = createAuthService({
      apiClient: fakeApi(jest.fn()),
      tokenStore: new MemoryTokenStore(),
      googleProvider: {
        signIn: jest.fn().mockRejectedValue(new AuthError('AUTH_CANCELLED', 'cancelled')),
        signOut: jest.fn(),
      },
    });

    const error = await service.signInWithGoogle().catch(value => value);
    expect(isAuthCancelledError(error)).toBe(true);
  });

  it('reports missing OAuth configuration before opening the provider', async () => {
    const provider = createGoogleAuthProvider({
      googleWebClientId: '',
      googleIosClientId: '',
    });

    await expect(provider.signIn()).rejects.toMatchObject({
      code: 'AUTH_CONFIG_MISSING',
    });
  });

  it('clears local state and signs out Google even when server revoke fails', async () => {
    const request = jest.fn().mockRejectedValue(new Error('offline'));
    const tokenStore = new MemoryTokenStore();
    await tokenStore.write({ refreshToken: 'refresh-1' });
    const googleProvider = { signIn: jest.fn(), signOut: jest.fn() };
    const service = createAuthService({ apiClient: fakeApi(request), tokenStore, googleProvider });

    await service.logout();

    await expect(tokenStore.read()).resolves.toBeNull();
    expect(googleProvider.signOut).toHaveBeenCalledTimes(1);
  });
});

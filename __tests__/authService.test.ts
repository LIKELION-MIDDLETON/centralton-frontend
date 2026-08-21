import { ApiError, type ApiClient } from '../src/api/client';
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

  it('maps PROFILE_REQUIRED to profile setup during Google auth and restore', async () => {
    const request = jest.fn().mockResolvedValue({
      ...backendSession,
      user: { ...backendSession.user, onboardingStatus: 'PROFILE_REQUIRED' },
    });
    const service = createAuthService({
      apiClient: fakeApi(request),
      tokenStore: new MemoryTokenStore(),
      googleProvider: {
        signIn: jest.fn().mockResolvedValue({ idToken: 'google-id-token' }),
        signOut: jest.fn(),
      },
    });

    await expect(service.signInWithGoogle(true)).resolves.toMatchObject({
      onboardingStatus: 'profileSetup',
    });
  });

  it('uses /me PROFILE_REQUIRED when restoring an existing Centralton session', async () => {
    const request = jest.fn((path: string) => {
      if (path === '/auth/refresh') return Promise.resolve(backendSession);
      return Promise.resolve({
        ...backendSession.user,
        onboardingStatus: 'PROFILE_REQUIRED',
      });
    });
    const tokenStore = new MemoryTokenStore();
    await tokenStore.write({ refreshToken: 'old-refresh' });
    const service = createAuthService({
      apiClient: fakeApi(request),
      tokenStore,
      googleProvider: { signIn: jest.fn(), signOut: jest.fn() },
    });

    await expect(service.restoreSession()).resolves.toMatchObject({
      onboardingStatus: 'profileSetup',
    });
    expect(request).toHaveBeenCalledWith('/me');
  });

  it('uses the dev mock endpoint and stores its normal Centralton session', async () => {
    const request = jest.fn().mockResolvedValue(backendSession);
    const tokenStore = new MemoryTokenStore();
    const service = createAuthService({
      apiClient: fakeApi(request),
      tokenStore,
      runtime: {
        apiBaseUrl: 'https://api.example.com/api/v1',
        googleWebClientId: '',
        googleIosClientId: '',
        googleIosReversedClientId: '',
        enableMockGoogleAuth: true,
        devAuthHeaderValue: 'dev-only-header',
      },
    });

    await service.signInWithMockGoogle();

    expect(request).toHaveBeenCalledWith('/dev/auth/mock-google', expect.objectContaining({
      headers: { 'X-Centralton-Dev-Auth': 'dev-only-header' },
      skipAuth: true,
    }));
    await expect(tokenStore.read()).resolves.toMatchObject({ refreshToken: 'centralton-refresh' });
  });

  it('does not call mock auth when the runtime flag is off or the header is missing', async () => {
    const mockGoogle = jest.fn();
    const baseAuthApi = {
      exchangeGoogleIdToken: jest.fn(),
      refresh: jest.fn(),
      me: jest.fn(),
      logout: jest.fn(),
      updateProfile: jest.fn(),
      mockGoogle,
    };
    const service = createAuthService({
      authApi: baseAuthApi,
      tokenStore: new MemoryTokenStore(),
      runtime: {
        apiBaseUrl: 'https://api.example.com/api/v1',
        googleWebClientId: '',
        googleIosClientId: '',
        googleIosReversedClientId: '',
        enableMockGoogleAuth: false,
        devAuthHeaderValue: '',
      },
    });
    await expect(service.signInWithMockGoogle()).rejects.toMatchObject({
      code: 'AUTH_CONFIG_MISSING',
    });
    expect(mockGoogle).not.toHaveBeenCalled();

    const missingHeaderService = createAuthService({
      authApi: baseAuthApi,
      tokenStore: new MemoryTokenStore(),
      runtime: {
        apiBaseUrl: 'https://api.example.com/api/v1',
        googleWebClientId: '',
        googleIosClientId: '',
        googleIosReversedClientId: '',
        enableMockGoogleAuth: true,
        devAuthHeaderValue: '',
      },
    });
    await expect(missingHeaderService.signInWithMockGoogle()).rejects.toMatchObject({
      code: 'AUTH_CONFIG_MISSING',
    });
    expect(mockGoogle).not.toHaveBeenCalled();
  });

  it('preserves profile field errors from a 409 response', async () => {
    const updateProfile = jest.fn().mockRejectedValue(
      new ApiError('이미 사용 중인 닉네임이에요.', 409, 'PROFILE_CONFLICT', {
        errors: { nickname: '이미 사용 중인 닉네임이에요.' },
      }),
    );
    const service = createAuthService({
      apiClient: fakeApi(jest.fn()),
      authApi: {
        exchangeGoogleIdToken: jest.fn(),
        refresh: jest.fn(),
        me: jest.fn(),
        logout: jest.fn(),
        updateProfile,
        mockGoogle: jest.fn(),
      },
      tokenStore: new MemoryTokenStore(),
      googleProvider: { signIn: jest.fn(), signOut: jest.fn() },
    });

    await expect(service.updateProfile({
      nickname: '서윤',
      postalCode: '04000',
      addressLine1: '서울',
      addressLine2: '',
    })).rejects.toMatchObject({
      code: 'AUTH_PROFILE_VALIDATION',
      fieldErrors: { nickname: '이미 사용 중인 닉네임이에요.' },
      status: 409,
    });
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

  it('does not let a stale Google exchange repopulate a session after logout', async () => {
    let resolveExchange!: (value: typeof backendSession) => void;
    const exchange = new Promise<typeof backendSession>(resolve => {
      resolveExchange = resolve;
    });
    const tokenStore = new MemoryTokenStore();
    const service = createAuthService({
      apiClient: fakeApi(jest.fn()),
      authApi: {
        exchangeGoogleIdToken: jest.fn().mockReturnValue(exchange),
        refresh: jest.fn(),
        me: jest.fn(),
        logout: jest.fn().mockResolvedValue(undefined),
        updateProfile: jest.fn(),
        mockGoogle: jest.fn(),
      },
      tokenStore,
      googleProvider: {
        signIn: jest.fn().mockResolvedValue({ idToken: 'stale-google-token' }),
        signOut: jest.fn(),
      },
    });

    const signIn = service.signInWithGoogle();
    await Promise.resolve();
    const logout = service.logout();
    resolveExchange(backendSession);

    await expect(signIn).rejects.toMatchObject({ code: 'AUTH_SESSION_EXPIRED' });
    await logout;
    await expect(tokenStore.read()).resolves.toBeNull();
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

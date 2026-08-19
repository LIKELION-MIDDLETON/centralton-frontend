import { createApiClient, type ApiClient, ApiError } from '../api/client';
import { createAuthApi, type AuthApi } from '../api/authApi';
import {
  KeychainTokenStore,
  type StoredRefreshToken,
  type TokenStore,
} from '../auth/tokenStore';
import { runtimeConfig, type RuntimeConfig } from '../config/runtime';
import {
  AuthError,
  type AuthSession,
  type AuthErrorCode,
  type BackendAuthSessionResponse,
  type BackendOnboardingStatus,
  type OnboardingStatus,
} from '../types/auth';

export interface GoogleAuthResult {
  idToken: string;
}

export interface GoogleAuthProvider {
  signIn(): Promise<GoogleAuthResult>;
  signOut(): Promise<void>;
}

export interface AuthService {
  restoreSession(): Promise<AuthSession | null>;
  signInWithGoogle(termsAccepted?: boolean): Promise<AuthSession>;
  linkGoogle(): Promise<AuthSession>;
  logout(): Promise<void>;
}

type NativeGoogleSdk = {
  GoogleSignin: {
    configure(options: {
      webClientId: string;
      iosClientId: string;
      offlineAccess: boolean;
    }): void;
    signIn(): Promise<unknown>;
    signOut(): Promise<void>;
  };
  statusCodes?: { SIGN_IN_CANCELLED?: string; IN_PROGRESS?: string };
};

declare const require: ((moduleName: string) => unknown) | undefined;

function getNativeGoogleSdk(): NativeGoogleSdk {
  try {
    if (typeof require !== 'function') throw new Error('Google SDK is unavailable');
    return require('@react-native-google-signin/google-signin') as NativeGoogleSdk;
  } catch {
    throw new AuthError(
      'AUTH_CONFIG_MISSING',
      'Google 로그인 모듈이 설치되지 않았어요.',
    );
  }
}

function isGoogleCancelled(error: unknown, sdk: NativeGoogleSdk): boolean {
  const value = error as { code?: string; message?: string } | null;
  const code = value?.code;
  return (
    code === sdk.statusCodes?.SIGN_IN_CANCELLED ||
    code === 'SIGN_IN_CANCELLED' ||
    code === 'SIGN_IN_CANCELED' ||
    value?.message?.toLowerCase().includes('cancel') === true
  );
}

export function createGoogleAuthProvider(
  config: Pick<RuntimeConfig, 'googleWebClientId' | 'googleIosClientId'>,
): GoogleAuthProvider {
  let configured = false;

  const configure = (sdk: NativeGoogleSdk) => {
    if (!config.googleWebClientId || !config.googleIosClientId) {
      throw new AuthError(
        'AUTH_CONFIG_MISSING',
        'Google OAuth client ID가 설정되지 않았어요.',
      );
    }
    if (!configured) {
      sdk.GoogleSignin.configure({
        webClientId: config.googleWebClientId,
        iosClientId: config.googleIosClientId,
        offlineAccess: false,
      });
      configured = true;
    }
  };

  return {
    async signIn() {
      const sdk = getNativeGoogleSdk();
      configure(sdk);
      try {
        const response = (await sdk.GoogleSignin.signIn()) as {
          type?: string;
          data?: { idToken?: string | null };
          idToken?: string | null;
        };
        if (response.type === 'cancelled' || response.type === 'canceled') {
          throw new AuthError('AUTH_CANCELLED', 'Google 로그인을 취소했어요.');
        }
        const idToken = response.data?.idToken ?? response.idToken;
        if (!idToken) {
          throw new AuthError(
            'AUTH_INVALID_RESPONSE',
            'Google 로그인 토큰을 받지 못했어요.',
          );
        }
        return { idToken };
      } catch (error) {
        if (error instanceof AuthError) throw error;
        if (isGoogleCancelled(error, sdk)) {
          throw new AuthError('AUTH_CANCELLED', 'Google 로그인을 취소했어요.');
        }
        throw new AuthError('AUTH_NETWORK', 'Google 로그인을 완료하지 못했어요.');
      }
    },
    async signOut() {
      try {
        const sdk = getNativeGoogleSdk();
        configure(sdk);
        await sdk.GoogleSignin.signOut();
      } catch {
        // Provider sign-out is best effort after the Centralton session is gone.
      }
    },
  };
}

export const unavailableGoogleAuthProvider: GoogleAuthProvider = {
  async signIn() {
    throw new AuthError(
      'AUTH_CONFIG_MISSING',
      'Google OAuth 설정이 아직 준비되지 않았어요.',
    );
  },
  async signOut() {},
};

function mapOnboardingStatus(status: BackendOnboardingStatus | string): OnboardingStatus {
  switch (status) {
    case 'SURVEY':
    case 'SURVEY_REQUIRED':
      return 'survey';
    case 'PHOTO':
    case 'PHOTO_REQUIRED':
      return 'photo';
    case 'RECOMMENDATION':
    case 'RECOMMENDATION_PENDING':
      return 'recommendation';
    case 'COMPLETE':
    case 'COMPLETED':
      return 'complete';
    default:
      throw new AuthError(
        'AUTH_INVALID_RESPONSE',
        '온보딩 상태를 확인하지 못했어요.',
      );
  }
}

const initialsFor = (name: string) => {
  const normalized = name.trim();
  return normalized.slice(-2).toUpperCase() || 'CT';
};

function toAuthSession(response: BackendAuthSessionResponse): AuthSession {
  if (
    typeof response.tokenType !== 'string' ||
    response.tokenType.toLowerCase() !== 'bearer' ||
    !response.accessToken ||
    !response.refreshToken ||
    !response.user?.id ||
    !response.user.email
  ) {
    throw new AuthError(
      'AUTH_INVALID_RESPONSE',
      '인증 서버 응답이 올바르지 않아요.',
    );
  }
  const name = response.user.name?.trim() || response.user.displayName?.trim() || response.user.email;
  return {
    user: {
      name,
      initials: initialsFor(name),
      email: response.user.email,
      accountLabel: 'Centralton 회원',
    },
    onboardingStatus: mapOnboardingStatus(
      response.user.onboardingStatus ?? response.onboardingStatus ?? '',
    ),
    tokenType: 'Bearer',
    accessToken: response.accessToken,
    accessExpiresAt: response.accessExpiresAt ?? response.accessTokenExpiresAt,
    refreshToken: response.refreshToken,
    refreshExpiresAt: response.refreshExpiresAt ?? response.refreshTokenExpiresAt,
    googleLinked: response.user.googleLinked,
  };
}

function toAuthError(error: unknown): AuthError {
  if (error instanceof AuthError) return error;
  if (error instanceof ApiError) {
    if (error.code === 'API_CONFIG_MISSING') {
      return new AuthError('AUTH_CONFIG_MISSING', error.message);
    }
    if (error.code === 'AUTH_SESSION_EXPIRED' || error.status === 401) {
      return new AuthError('AUTH_SESSION_EXPIRED', error.message);
    }
    if (error.status === 0 || error.status >= 500) {
      return new AuthError('AUTH_NETWORK', error.message);
    }
    return new AuthError('AUTH_UNKNOWN', error.message);
  }
  return new AuthError('AUTH_NETWORK', '네트워크 요청을 완료하지 못했어요.');
}

function refreshTokenFromSession(session: AuthSession): StoredRefreshToken {
  if (!session.refreshToken) throw new AuthError('AUTH_INVALID_RESPONSE', 'refresh token이 없습니다.');
  return {
    refreshToken: session.refreshToken,
    ...(session.refreshExpiresAt ? { refreshExpiresAt: session.refreshExpiresAt } : {}),
  };
}

export interface CreateAuthServiceOptions {
  apiClient?: ApiClient;
  authApi?: AuthApi;
  tokenStore?: TokenStore;
  googleProvider?: GoogleAuthProvider;
  runtime?: RuntimeConfig;
}

export function createAuthService(options: CreateAuthServiceOptions = {}): AuthService {
  const tokenStore = options.tokenStore ?? new KeychainTokenStore();
  const api = options.apiClient ?? createApiClient(
    (options.runtime ?? runtimeConfig).apiBaseUrl,
    tokenStore,
  );
  const authApi = options.authApi ?? createAuthApi(api);
  const googleProvider = options.googleProvider ?? createGoogleAuthProvider(
    options.runtime ?? runtimeConfig,
  );

  const saveSession = async (response: BackendAuthSessionResponse) => {
    const session = toAuthSession(response);
    await tokenStore.write(refreshTokenFromSession(session));
    api.setAccessToken(session.accessToken ?? null);
    return session;
  };

  return {
    async restoreSession() {
      let stored: StoredRefreshToken | null;
      try {
        stored = await tokenStore.read();
      } catch {
        return null;
      }
      if (!stored) return null;
      try {
        const response = await authApi.refresh(stored.refreshToken);
        const session = await saveSession(response);
        const meResponse = await authApi.me();
        const me = meResponse.user ?? meResponse;
        if (!me?.id || !me.email) return session;
        const name = me.name?.trim() || me.displayName?.trim() || me.email;
        return {
          ...session,
          user: {
            ...session.user,
            name,
            initials: initialsFor(name),
            email: me.email,
          },
          onboardingStatus: me.onboardingStatus
            ? mapOnboardingStatus(me.onboardingStatus)
            : session.onboardingStatus,
          googleLinked: me.googleLinked ?? session.googleLinked,
        };
      } catch {
        try {
          await tokenStore.clear();
        } catch {
          // Keep startup signed out even if a corrupted secure store cannot clear.
        }
        api.clearAccessToken();
        return null;
      }
    },

    async signInWithGoogle(termsAccepted) {
      let googleResult: GoogleAuthResult;
      try {
        googleResult = await googleProvider.signIn();
      } catch (error) {
        throw toAuthError(error);
      }
      // The Google token only exists for this exchange and is never persisted.
      try {
        if (!googleResult.idToken) {
          throw new AuthError('AUTH_INVALID_RESPONSE', 'Google ID token이 없습니다.');
        }
        const response = await authApi.exchangeGoogleIdToken(
          googleResult.idToken,
          termsAccepted,
        );
        return await saveSession(response);
      } catch (error) {
        throw toAuthError(error);
      } finally {
        googleResult = { idToken: '' };
      }
    },

    async linkGoogle() {
      let googleResult: GoogleAuthResult;
      try {
        googleResult = await googleProvider.signIn();
      } catch (error) {
        throw toAuthError(error);
      }
      try {
        if (!googleResult.idToken) {
          throw new AuthError('AUTH_INVALID_RESPONSE', 'Google ID token이 없습니다.');
        }
        const response = await authApi.linkGoogle(googleResult.idToken);
        return await saveSession(response);
      } catch (error) {
        throw toAuthError(error);
      } finally {
        googleResult = { idToken: '' };
      }
    },

    async logout() {
      let stored: StoredRefreshToken | null = null;
      try {
        stored = await tokenStore.read();
        if (stored) {
          await authApi.logout(stored.refreshToken);
        }
      } catch {
        // Server revoke is best effort; local secure state is always cleared.
      } finally {
        try {
          await tokenStore.clear();
        } catch {
          // Local memory is still cleared below if the native keychain is unavailable.
        }
        api.clearAccessToken();
        try {
          await googleProvider.signOut();
        } catch {
          // Local Centralton state is already gone; provider cleanup is best effort.
        }
      }
    },
  };
}

export const productionAuthService = createAuthService();
export const defaultAuthService: AuthService = productionAuthService;

export function isAuthCancelledError(error: unknown): boolean {
  return error instanceof AuthError && error.code === 'AUTH_CANCELLED';
}

export { AuthError };
export type { AuthErrorCode };

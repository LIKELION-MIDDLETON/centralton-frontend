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
import type {
  ProfileFieldErrors,
  ProfileSetupInput,
  UserProfile,
} from '../types/profile';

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
  signInWithMockGoogle(termsAccepted?: boolean): Promise<AuthSession>;
  updateProfile(input: ProfileSetupInput): Promise<ProfileUpdateResult>;
  logout(): Promise<void>;
}

export interface ProfileUpdateResult {
  user: UserProfile;
  onboardingStatus: OnboardingStatus;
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
    case 'PROFILE_REQUIRED':
      return 'profileSetup';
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

function toUserProfile(user: {
  id?: string;
  email?: string;
  nickname?: string;
  name?: string;
  displayName?: string;
}): UserProfile {
  if (!user.id || !user.email) {
    throw new AuthError(
      'AUTH_INVALID_RESPONSE',
      '계정 정보를 확인하지 못했어요.',
    );
  }
  const name = user.nickname?.trim() || user.name?.trim() || user.displayName?.trim() || user.email;
  return {
    name,
    initials: initialsFor(name),
    email: user.email,
    accountLabel: 'Centralton 회원',
  };
}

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
  return {
    user: toUserProfile(response.user),
    onboardingStatus: mapOnboardingStatus(
      response.user.onboardingStatus ?? response.onboardingStatus ?? '',
    ),
    tokenType: 'Bearer',
    accessToken: response.accessToken,
    accessExpiresAt: response.accessExpiresAt ?? response.accessTokenExpiresAt,
    refreshToken: response.refreshToken,
    refreshExpiresAt: response.refreshExpiresAt ?? response.refreshTokenExpiresAt,
  };
}

function toProfileUpdateResult(response: {
  user?: {
    id?: string;
    email?: string;
    nickname?: string;
    name?: string;
    displayName?: string;
    onboardingStatus?: BackendOnboardingStatus | string;
  };
  id?: string;
  email?: string;
  nickname?: string;
  name?: string;
  displayName?: string;
  onboardingStatus?: BackendOnboardingStatus | string;
}): ProfileUpdateResult {
  const user = response.user ?? response;
  return {
    user: toUserProfile(user),
    onboardingStatus: mapOnboardingStatus(user.onboardingStatus ?? 'SURVEY_REQUIRED'),
  };
}

function profileFieldErrors(details: unknown): ProfileFieldErrors {
  const result: ProfileFieldErrors = {};
  const record = details && typeof details === 'object'
    ? details as Record<string, unknown>
    : null;
  const candidates = [
    record,
    record?.errors,
    record?.fieldErrors,
    record?.validationErrors,
    record?.violations,
  ];

  for (const candidate of candidates) {
    if (Array.isArray(candidate)) {
      for (const violation of candidate) {
        if (!violation || typeof violation !== 'object') continue;
        const item = violation as Record<string, unknown>;
        const field = item.field ?? item.name ?? item.propertyPath;
        const message = item.message;
        if (
          typeof field === 'string' &&
          ['nickname', 'postalCode', 'addressLine1', 'addressLine2'].includes(field) &&
          typeof message === 'string'
        ) {
          result[field as keyof ProfileFieldErrors] = message;
        }
      }
      continue;
    }
    if (!candidate || typeof candidate !== 'object') continue;
    for (const field of ['nickname', 'postalCode', 'addressLine1', 'addressLine2'] as const) {
      const value = (candidate as Record<string, unknown>)[field];
      if (typeof value === 'string') result[field] = value;
      if (Array.isArray(value) && typeof value[0] === 'string') result[field] = value[0];
    }
  }
  return result;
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
    if (error.status === 400 || error.status === 409) {
      return new AuthError(
        'AUTH_PROFILE_VALIDATION',
        error.message || '입력한 정보를 확인해 주세요.',
        { fieldErrors: profileFieldErrors(error.details), status: error.status },
      );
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
  const config = options.runtime ?? runtimeConfig;
  const tokenStore = options.tokenStore ?? new KeychainTokenStore();
  const api = options.apiClient ?? createApiClient(
    config.apiBaseUrl,
    tokenStore,
  );
  const authApi = options.authApi ?? createAuthApi(api);
  const googleProvider = options.googleProvider ?? createGoogleAuthProvider(
    config,
  );
  let operationGeneration = 0;

  const saveSession = async (
    response: BackendAuthSessionResponse,
    generation?: number,
  ) => {
    if (generation !== undefined && generation !== operationGeneration) {
      throw new AuthError('AUTH_SESSION_EXPIRED', '인증 상태가 변경되었어요.');
    }
    const session = toAuthSession(response);
    await tokenStore.write(refreshTokenFromSession(session));
    if (generation !== undefined && generation !== operationGeneration) {
      throw new AuthError('AUTH_SESSION_EXPIRED', '인증 상태가 변경되었어요.');
    }
    api.setAccessToken(session.accessToken ?? null);
    return session;
  };

  return {
    async restoreSession() {
      const generation = ++operationGeneration;
      let stored: StoredRefreshToken | null;
      try {
        stored = await tokenStore.read();
      } catch {
        return null;
      }
      if (!stored) return null;
      try {
        const response = await authApi.refresh(stored.refreshToken);
        if (generation !== operationGeneration) return null;
        const session = await saveSession(response, generation);
        if (generation !== operationGeneration) return null;
        const meResponse = await authApi.me();
        if (generation !== operationGeneration) return null;
        const me = meResponse.user ?? meResponse;
        if (!me?.id || !me.email) return session;
        return {
          ...session,
          user: toUserProfile(me),
          onboardingStatus: me.onboardingStatus
            ? mapOnboardingStatus(me.onboardingStatus)
            : session.onboardingStatus,
        };
      } catch {
        if (generation !== operationGeneration) return null;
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
      const generation = ++operationGeneration;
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
        return await saveSession(response, generation);
      } catch (error) {
        throw toAuthError(error);
      } finally {
        googleResult = { idToken: '' };
      }
    },

    async signInWithMockGoogle() {
      const generation = ++operationGeneration;
      if (!__DEV__ || !config.enableMockGoogleAuth) {
        throw new AuthError(
          'AUTH_CONFIG_MISSING',
          '개발용 Google 우회 인증이 켜져 있지 않아요.',
        );
      }
      if (!config.devAuthHeaderValue) {
        throw new AuthError(
          'AUTH_CONFIG_MISSING',
          '개발용 인증 헤더 설정이 없어 테스트 계정을 시작할 수 없어요.',
        );
      }
      try {
        const response = await authApi.mockGoogle(config.devAuthHeaderValue);
        return await saveSession(response, generation);
      } catch (error) {
        throw toAuthError(error);
      }
    },

    async updateProfile(input) {
      try {
        return toProfileUpdateResult(await authApi.updateProfile(input));
      } catch (error) {
        throw toAuthError(error);
      }
    },

    async logout() {
      const generation = ++operationGeneration;
      let stored: StoredRefreshToken | null = null;
      try {
        stored = await tokenStore.read();
        if (generation !== operationGeneration) return;
        if (stored) {
          await authApi.logout(stored.refreshToken);
        }
      } catch {
        // Server revoke is best effort; local secure state is always cleared.
      } finally {
        if (generation !== operationGeneration) return;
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

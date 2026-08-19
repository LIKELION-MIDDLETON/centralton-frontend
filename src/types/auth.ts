import type { UserProfile } from './profile';

/** Kept only for the Jest demo fixture while the production flow is Google-only. */
export interface LoginInput {
  email: string;
  password: string;
}

/** Kept only for the Jest demo fixture while the production flow is Google-only. */
export interface SignupInput extends LoginInput {
  name: string;
}

export type OnboardingStatus =
  | 'survey'
  | 'photo'
  | 'recommendation'
  | 'complete';

/** Values accepted from either the public API contract or the Java enum. */
export type BackendOnboardingStatus =
  | 'SURVEY'
  | 'PHOTO'
  | 'RECOMMENDATION'
  | 'COMPLETE'
  | 'SURVEY_REQUIRED'
  | 'PHOTO_REQUIRED'
  | 'RECOMMENDATION_PENDING'
  | 'COMPLETED';

export interface BackendUser {
  id: string;
  email: string;
  name?: string;
  displayName?: string;
  avatarUrl?: string | null;
  googleLinked?: boolean;
  onboardingStatus?: BackendOnboardingStatus | string;
}

export interface BackendAuthSessionResponse {
  tokenType: 'Bearer' | string;
  accessToken: string;
  accessExpiresAt?: string;
  accessTokenExpiresAt?: string;
  refreshToken: string;
  refreshExpiresAt?: string;
  refreshTokenExpiresAt?: string;
  isNewUser?: boolean;
  onboardingStatus?: BackendOnboardingStatus | string;
  user: BackendUser;
}

export interface BackendMeResponse extends BackendUser {
  user?: BackendUser;
}

export type AuthErrorCode =
  | 'AUTH_CANCELLED'
  | 'AUTH_CONFIG_MISSING'
  | 'AUTH_NETWORK'
  | 'AUTH_INVALID_RESPONSE'
  | 'AUTH_SESSION_EXPIRED'
  | 'AUTH_ACCOUNT_LINK_REQUIRED'
  | 'AUTH_UNKNOWN';

export class AuthError extends Error {
  readonly code: AuthErrorCode;

  constructor(code: AuthErrorCode, message: string) {
    super(message);
    this.name = 'AuthError';
    this.code = code;
  }
}

export interface AuthSession {
  user: UserProfile;
  onboardingStatus: OnboardingStatus;
  googleLinked?: boolean;
  tokenType?: 'Bearer';
  accessToken?: string;
  accessExpiresAt?: string;
  refreshToken?: string;
  refreshExpiresAt?: string;
}

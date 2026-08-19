import type { ProfileFieldErrors, UserProfile } from './profile';

export type OnboardingStatus =
  | 'profileSetup'
  | 'survey'
  | 'photo'
  | 'recommendation'
  | 'complete';

/** Values accepted from either the public API contract or the Java enum. */
export type BackendOnboardingStatus =
  | 'PROFILE_REQUIRED'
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
  nickname?: string;
  name?: string;
  displayName?: string;
  avatarUrl?: string | null;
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
  | 'AUTH_PROFILE_VALIDATION'
  | 'AUTH_SESSION_EXPIRED'
  | 'AUTH_UNKNOWN';

export class AuthError extends Error {
  readonly code: AuthErrorCode;
  readonly fieldErrors?: ProfileFieldErrors;
  readonly status?: number;

  constructor(
    code: AuthErrorCode,
    message: string,
    options: { fieldErrors?: ProfileFieldErrors; status?: number } = {},
  ) {
    super(message);
    this.name = 'AuthError';
    this.code = code;
    this.fieldErrors = options.fieldErrors;
    this.status = options.status;
  }
}

export interface AuthSession {
  user: UserProfile;
  onboardingStatus: OnboardingStatus;
  tokenType?: 'Bearer';
  accessToken?: string;
  accessExpiresAt?: string;
  refreshToken?: string;
  refreshExpiresAt?: string;
}

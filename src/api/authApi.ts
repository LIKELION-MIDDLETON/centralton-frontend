import type { ApiClient } from './client';
import type {
  BackendAuthSessionResponse,
  BackendMeResponse,
} from '../types/auth';
import type { ProfileSetupInput } from '../types/profile';

export interface AuthApi {
  exchangeGoogleIdToken(
    idToken: string,
    termsAccepted?: boolean,
  ): Promise<BackendAuthSessionResponse>;
  refresh(refreshToken: string): Promise<BackendAuthSessionResponse>;
  me(): Promise<BackendMeResponse>;
  logout(refreshToken: string): Promise<void>;
  updateProfile(input: ProfileSetupInput): Promise<BackendMeResponse>;
  mockGoogle(devAuthHeaderValue: string): Promise<BackendAuthSessionResponse>;
}

export function createAuthApi(apiClient: ApiClient): AuthApi {
  return {
    exchangeGoogleIdToken(idToken, termsAccepted) {
      const body = termsAccepted === undefined
        ? { idToken }
        : { idToken, termsAccepted };
      return apiClient.request<BackendAuthSessionResponse>('/auth/google', {
        method: 'POST',
        body,
        skipAuth: true,
        retryOnUnauthorized: false,
      });
    },
    refresh(refreshToken) {
      return apiClient.request<BackendAuthSessionResponse>('/auth/refresh', {
        method: 'POST',
        body: { refreshToken },
        skipAuth: true,
        retryOnUnauthorized: false,
      });
    },
    me() {
      return apiClient.request<BackendMeResponse>('/me');
    },
    logout(refreshToken) {
      return apiClient.request<void>('/auth/logout', {
        method: 'POST',
        body: { refreshToken },
        retryOnUnauthorized: false,
      });
    },
    updateProfile(input) {
      return apiClient.request<BackendMeResponse>('/me/profile', {
        method: 'PUT',
        body: input,
        retryOnUnauthorized: true,
      });
    },
    mockGoogle(devAuthHeaderValue) {
      return apiClient.request<BackendAuthSessionResponse>('/dev/auth/mock-google', {
        method: 'POST',
        headers: { 'X-Centralton-Dev-Auth': devAuthHeaderValue },
        skipAuth: true,
        retryOnUnauthorized: false,
      });
    },
  };
}

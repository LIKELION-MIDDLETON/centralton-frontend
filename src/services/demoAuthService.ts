import { demoUserProfile } from '../mocks/profile';
import type { AuthSession } from '../types/auth';
import type { ProfileSetupInput } from '../types/profile';
import type { AuthService, ProfileUpdateResult } from './authService';

/** Jest-only dependency injection. Production uses the API-backed service. */
export const demoAuthService: AuthService = {
  async restoreSession() {
    return null;
  },
  async signInWithGoogle(termsAccepted): Promise<AuthSession> {
    return {
      user: demoUserProfile,
      onboardingStatus: termsAccepted ? 'profileSetup' : 'complete',
    };
  },
  async signInWithMockGoogle(termsAccepted): Promise<AuthSession> {
    return {
      user: demoUserProfile,
      onboardingStatus: termsAccepted ? 'profileSetup' : 'complete',
    };
  },
  async updateProfile(input: ProfileSetupInput): Promise<ProfileUpdateResult> {
    return {
      user: {
        ...demoUserProfile,
        name: input.nickname.trim(),
        initials: input.nickname.trim().slice(-2).toUpperCase(),
      },
      onboardingStatus: 'survey',
    };
  },
  async logout() {},
};

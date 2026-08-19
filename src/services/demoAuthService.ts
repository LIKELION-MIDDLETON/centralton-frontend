import { demoUserProfile } from '../mocks/profile';
import type {
  AuthSession,
  LoginInput,
  SignupInput,
} from '../types/auth';
import type { AuthService } from './authService';

/**
 * Jest-only dependency-injection fixture. It is not the production auth
 * default and must never be used as a live authentication implementation.
 */
export interface DemoAuthService extends AuthService {
  login(input: LoginInput): Promise<AuthSession>;
  signup(input: SignupInput): Promise<AuthSession>;
}

const wait = (milliseconds: number) =>
  new Promise<void>(resolve => setTimeout(resolve, milliseconds));

export const demoAuthService: DemoAuthService = {
  async restoreSession() {
    return null;
  },
  async signInWithGoogle(termsAccepted) {
    await wait(250);
    return {
      user: demoUserProfile,
      onboardingStatus: termsAccepted ? 'survey' : 'complete',
    };
  },
  async linkGoogle() {
    return { user: demoUserProfile, onboardingStatus: 'complete' };
  },
  async logout() {},
  async login() {
    await wait(250);
    return { user: demoUserProfile, onboardingStatus: 'complete' };
  },
  async signup(input) {
    await wait(250);
    return {
      user: {
        name: input.name.trim(),
        initials: input.name.trim().slice(-2).toUpperCase(),
        email: input.email.trim(),
        accountLabel: 'Centralton 테스트 회원',
      },
      onboardingStatus: 'survey',
    };
  },
};

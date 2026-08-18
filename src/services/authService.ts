import { demoUserProfile } from '../mocks/profile';
import type { AuthSession, LoginInput, SignupInput } from '../types/auth';

export interface AuthService {
  login(input: LoginInput): Promise<AuthSession>;
  signup(input: SignupInput): Promise<AuthSession>;
}

const wait = (milliseconds: number) =>
  new Promise<void>(resolve => setTimeout(resolve, milliseconds));

export const demoAuthService: AuthService = {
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
        accountLabel: '로컬 데모 회원',
      },
      onboardingStatus: 'survey',
    };
  },
};

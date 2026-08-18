import type { UserProfile } from './profile';

export interface LoginInput {
  email: string;
  password: string;
}

export interface SignupInput extends LoginInput {
  name: string;
}

export type OnboardingStatus =
  | 'survey'
  | 'photo'
  | 'recommendation'
  | 'complete';

export interface AuthSession {
  user: UserProfile;
  onboardingStatus: OnboardingStatus;
}

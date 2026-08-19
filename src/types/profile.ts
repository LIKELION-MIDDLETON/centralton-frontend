export interface UserProfile {
  name: string;
  initials: string;
  email: string;
  accountLabel: string;
}

export interface ProfileSetupInput {
  nickname: string;
  postalCode: string;
  addressLine1: string;
  addressLine2: string;
}

export type ProfileField = keyof ProfileSetupInput;
export type ProfileFieldErrors = Partial<Record<ProfileField, string>>;

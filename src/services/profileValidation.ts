import type {
  ProfileFieldErrors,
  ProfileSetupInput,
} from '../types/profile';

export function validateProfileSetup(
  input: ProfileSetupInput,
): ProfileFieldErrors {
  const errors: ProfileFieldErrors = {};
  const nicknameLength = Array.from(input.nickname.trim()).length;

  if (nicknameLength < 2 || nicknameLength > 20) {
    errors.nickname = '닉네임은 2~20자로 입력해 주세요.';
  }
  if (!/^\d{5}$/.test(input.postalCode.trim())) {
    errors.postalCode = '우편번호는 숫자 5자리로 입력해 주세요.';
  }
  if (!input.addressLine1.trim()) {
    errors.addressLine1 = '기본 주소를 입력해 주세요.';
  }

  return errors;
}
